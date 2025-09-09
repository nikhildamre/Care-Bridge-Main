import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

interface BillingInvoiceRequest {
  patient_id: string;
  appointment_id?: string;
  service_date: string;
  due_date: string;
  services: BillingServiceRequest[];
  insurance_claim_id?: string;
  notes?: string;
}

interface BillingServiceRequest {
  code: string;
  description: string;
  quantity: number;
  unit_price: number;
  category: string;
  provider_id?: string;
}

interface BillingPaymentRequest {
  invoice_id: string;
  amount: number;
  payment_method: string;
  reference_number?: string;
  transaction_id?: string;
  processor?: string;
  notes?: string;
}

interface InsuranceClaimRequest {
  patient_id: string;
  invoice_id: string;
  insurance_provider: string;
  policy_number: string;
  group_number?: string;
  claim_amount: number;
  auth_number?: string;
  notes?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Get authorization header
    const authHeader = req.headers.get('Authorization');
    if (authHeader) {
      supabase.auth.setSession({
        access_token: authHeader.replace('Bearer ', ''),
        refresh_token: '',
      });
    }

    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;

    console.log(`Billing API: ${method} ${path}`);

    // Parse request body if present
    let body = null;
    if (method !== 'GET' && method !== 'DELETE') {
      try {
        body = await req.json();
      } catch (error) {
        console.error('Error parsing request body:', error);
      }
    }

    // Route handlers
    switch (true) {
      // GET /invoices - List invoices with filters
      case path === '/invoices' && method === 'GET': {
        const statusParam = url.searchParams.get('status');
        const patientNameParam = url.searchParams.get('patient_name');
        const dateFromParam = url.searchParams.get('date_from');
        const dateToParam = url.searchParams.get('date_to');
        const insuranceProviderParam = url.searchParams.get('insurance_provider');
        const pageParam = parseInt(url.searchParams.get('page') || '1');
        const limitParam = parseInt(url.searchParams.get('limit') || '50');

        let query = supabase
          .from('billing_invoices')
          .select(`
            *,
            patients (
              id,
              first_name,
              last_name,
              mrn
            ),
            billing_services (
              id,
              code,
              description,
              quantity,
              unit_price,
              total_price,
              category
            ),
            insurance_claims (
              id,
              insurance_provider,
              claim_number,
              status
            )
          `, { count: 'exact' })
          .order('created_at', { ascending: false });

        // Apply filters
        if (statusParam && statusParam !== 'all') {
          query = query.eq('status', statusParam);
        }

        if (dateFromParam) {
          query = query.gte('service_date', dateFromParam);
        }

        if (dateToParam) {
          query = query.lte('service_date', dateToParam);
        }

        if (patientNameParam) {
          query = query.ilike('patients.first_name', `%${patientNameParam}%`)
                      .or(`patients.last_name.ilike.%${patientNameParam}%`);
        }

        // Pagination
        const from = (pageParam - 1) * limitParam;
        const to = from + limitParam - 1;
        query = query.range(from, to);

        const { data, error, count } = await query;

        if (error) {
          console.error('Error fetching invoices:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Calculate derived fields for each invoice
        const processedInvoices = data?.map(invoice => {
          const totalAmount = invoice.billing_services?.reduce((sum: number, service: any) => 
            sum + (service.total_price || 0), 0) || 0;
          
          return {
            ...invoice,
            total_amount: totalAmount,
            patient_name: invoice.patients ? 
              `${invoice.patients.first_name} ${invoice.patients.last_name}` : 'Unknown',
            patient_mrn: invoice.patients?.mrn || '',
            balance_amount: totalAmount - (invoice.paid_amount || 0)
          };
        }) || [];

        return new Response(
          JSON.stringify({
            success: true,
            data: {
              invoices: processedInvoices,
              total: count || 0,
              page: pageParam,
              limit: limitParam,
              totalPages: Math.ceil((count || 0) / limitParam)
            }
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /invoices - Create new invoice
      case path === '/invoices' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const invoiceData = body as BillingInvoiceRequest;

        // Validate required fields
        const requiredFields = ['patient_id', 'service_date', 'due_date', 'services'];
        for (const field of requiredFields) {
          if (!invoiceData[field as keyof BillingInvoiceRequest]) {
            return new Response(
              JSON.stringify({ success: false, error: `Missing required field: ${field}` }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }

        // Generate invoice number
        const invoiceNumber = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
        
        // Calculate total amount
        const totalAmount = invoiceData.services.reduce((sum, service) => 
          sum + (service.quantity * service.unit_price), 0);

        // Create invoice
        const { data: invoice, error: invoiceError } = await supabase
          .from('billing_invoices')
          .insert([{
            invoice_number: invoiceNumber,
            patient_id: invoiceData.patient_id,
            appointment_id: invoiceData.appointment_id,
            service_date: invoiceData.service_date,
            due_date: invoiceData.due_date,
            total_amount: totalAmount,
            paid_amount: 0,
            balance_amount: totalAmount,
            status: 'draft',
            insurance_claim_id: invoiceData.insurance_claim_id,
            notes: invoiceData.notes
          }])
          .select()
          .single();

        if (invoiceError) {
          console.error('Error creating invoice:', invoiceError);
          return new Response(
            JSON.stringify({ success: false, error: invoiceError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Create billing services
        const servicesWithInvoiceId = invoiceData.services.map(service => ({
          ...service,
          invoice_id: invoice.id,
          total_price: service.quantity * service.unit_price
        }));

        const { data: services, error: servicesError } = await supabase
          .from('billing_services')
          .insert(servicesWithInvoiceId)
          .select();

        if (servicesError) {
          console.error('Error creating billing services:', servicesError);
          // Rollback invoice creation
          await supabase
            .from('billing_invoices')
            .delete()
            .eq('id', invoice.id);
          
          return new Response(
            JSON.stringify({ success: false, error: servicesError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ 
            success: true, 
            data: { 
              invoice: { ...invoice, services }, 
              invoice_number: invoiceNumber 
            } 
          }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // PUT /invoices/:id - Update invoice
      case path.startsWith('/invoices/') && method === 'PUT': {
        const invoiceId = path.split('/')[2];
        if (!invoiceId || !body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Invoice ID and request body are required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const updates = body as Partial<BillingInvoiceRequest>;

        const { data, error } = await supabase
          .from('billing_invoices')
          .update({
            ...updates,
            updated_at: new Date().toISOString()
          })
          .eq('id', invoiceId)
          .select(`
            *,
            patients (
              id,
              first_name,
              last_name,
              mrn
            ),
            billing_services (*)
          `)
          .single();

        if (error) {
          console.error('Error updating invoice:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { invoice: data } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // DELETE /invoices/:id - Delete invoice
      case path.startsWith('/invoices/') && method === 'DELETE': {
        const invoiceId = path.split('/')[2];

        if (!invoiceId) {
          return new Response(
            JSON.stringify({ success: false, error: 'Invoice ID is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Delete associated services first
        await supabase
          .from('billing_services')
          .delete()
          .eq('invoice_id', invoiceId);

        // Delete invoice
        const { data, error } = await supabase
          .from('billing_invoices')
          .delete()
          .eq('id', invoiceId)
          .select()
          .single();

        if (error) {
          console.error('Error deleting invoice:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { invoice: data } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /payments - List payments
      case path === '/payments' && method === 'GET': {
        const invoiceIdParam = url.searchParams.get('invoice_id');
        const pageParam = parseInt(url.searchParams.get('page') || '1');
        const limitParam = parseInt(url.searchParams.get('limit') || '50');

        let query = supabase
          .from('billing_payments')
          .select(`
            *,
            billing_invoices (
              id,
              invoice_number,
              patients (
                first_name,
                last_name
              )
            )
          `, { count: 'exact' })
          .order('payment_date', { ascending: false });

        if (invoiceIdParam) {
          query = query.eq('invoice_id', invoiceIdParam);
        }

        // Pagination
        const from = (pageParam - 1) * limitParam;
        const to = from + limitParam - 1;
        query = query.range(from, to);

        const { data, error, count } = await query;

        if (error) {
          console.error('Error fetching payments:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            data: {
              payments: data || [],
              total: count || 0,
              page: pageParam,
              limit: limitParam,
              totalPages: Math.ceil((count || 0) / limitParam)
            }
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /payments - Create payment
      case path === '/payments' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const paymentData = body as BillingPaymentRequest;

        // Validate required fields
        const requiredFields = ['invoice_id', 'amount', 'payment_method'];
        for (const field of requiredFields) {
          if (!paymentData[field as keyof BillingPaymentRequest]) {
            return new Response(
              JSON.stringify({ success: false, error: `Missing required field: ${field}` }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }

        // Get current invoice to update paid amount
        const { data: invoice, error: invoiceError } = await supabase
          .from('billing_invoices')
          .select('id, paid_amount, total_amount')
          .eq('id', paymentData.invoice_id)
          .single();

        if (invoiceError || !invoice) {
          return new Response(
            JSON.stringify({ success: false, error: 'Invoice not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Create payment record
        const { data: payment, error: paymentError } = await supabase
          .from('billing_payments')
          .insert([{
            invoice_id: paymentData.invoice_id,
            amount: paymentData.amount,
            payment_method: paymentData.payment_method,
            payment_date: new Date().toISOString(),
            reference_number: paymentData.reference_number,
            transaction_id: paymentData.transaction_id,
            processor: paymentData.processor,
            status: 'completed',
            notes: paymentData.notes
          }])
          .select()
          .single();

        if (paymentError) {
          console.error('Error creating payment:', paymentError);
          return new Response(
            JSON.stringify({ success: false, error: paymentError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Update invoice paid amount and status
        const newPaidAmount = (invoice.paid_amount || 0) + paymentData.amount;
        const newBalanceAmount = invoice.total_amount - newPaidAmount;
        const newStatus = newBalanceAmount <= 0 ? 'paid' : 
                         newPaidAmount > 0 ? 'partial' : 'sent';

        const { error: updateError } = await supabase
          .from('billing_invoices')
          .update({
            paid_amount: newPaidAmount,
            balance_amount: newBalanceAmount,
            status: newStatus,
            updated_at: new Date().toISOString()
          })
          .eq('id', paymentData.invoice_id);

        if (updateError) {
          console.error('Error updating invoice:', updateError);
          // Don't fail the payment creation, but log the error
        }

        return new Response(
          JSON.stringify({ success: true, data: { payment } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /payments/card - Process card payment
      case path === '/payments/card' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { invoice_id, amount, card_data } = body;

        // Simulate card processing (in real implementation, this would call a payment processor)
        const isSuccessful = Math.random() > 0.1; // 90% success rate for demo

        if (!isSuccessful) {
          return new Response(
            JSON.stringify({ success: false, error: 'Card payment declined' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Create payment record with card processing details
        const transactionId = `TXN${Date.now()}`;
        const referenceNumber = `CC${Date.now().toString().slice(-6)}`;

        const paymentData = {
          invoice_id,
          amount,
          payment_method: 'Credit Card',
          reference_number: referenceNumber,
          transaction_id: transactionId,
          processor: 'Demo Processor',
          notes: `Card ending in ${card_data?.last_four || '****'}`
        };

        // Use the existing payment creation logic
        const result = await this.createPayment(supabase, paymentData);
        
        return new Response(
          JSON.stringify(result),
          { status: result.success ? 201 : 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /payments/:id/refund - Process refund
      case path.match(/^\/payments\/(.+)\/refund$/) && method === 'POST': {
        const paymentId = path.split('/')[2];
        const { amount, reason } = body || {};

        // Get original payment
        const { data: originalPayment, error: paymentError } = await supabase
          .from('billing_payments')
          .select('*')
          .eq('id', paymentId)
          .single();

        if (paymentError || !originalPayment) {
          return new Response(
            JSON.stringify({ success: false, error: 'Payment not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const refundAmount = amount || originalPayment.amount;

        // Create refund record
        const { data: refund, error: refundError } = await supabase
          .from('billing_payments')
          .insert([{
            invoice_id: originalPayment.invoice_id,
            amount: -refundAmount,
            payment_method: `${originalPayment.payment_method} Refund`,
            payment_date: new Date().toISOString(),
            reference_number: `REF${Date.now().toString().slice(-6)}`,
            status: 'completed',
            notes: reason || 'Refund processed'
          }])
          .select()
          .single();

        if (refundError) {
          console.error('Error creating refund:', refundError);
          return new Response(
            JSON.stringify({ success: false, error: refundError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Update original payment status
        await supabase
          .from('billing_payments')
          .update({ status: 'refunded' })
          .eq('id', paymentId);

        return new Response(
          JSON.stringify({ success: true, data: { refund } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /insurance-claims - List insurance claims
      case path === '/insurance-claims' && method === 'GET': {
        const patientIdParam = url.searchParams.get('patient_id');
        const pageParam = parseInt(url.searchParams.get('page') || '1');
        const limitParam = parseInt(url.searchParams.get('limit') || '50');

        let query = supabase
          .from('insurance_claims')
          .select(`
            *,
            patients (
              first_name,
              last_name
            ),
            billing_invoices (
              invoice_number,
              total_amount
            )
          `, { count: 'exact' })
          .order('submitted_date', { ascending: false });

        if (patientIdParam) {
          query = query.eq('patient_id', patientIdParam);
        }

        // Pagination
        const from = (pageParam - 1) * limitParam;
        const to = from + limitParam - 1;
        query = query.range(from, to);

        const { data, error, count } = await query;

        if (error) {
          console.error('Error fetching insurance claims:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            data: {
              claims: data || [],
              total: count || 0,
              page: pageParam,
              limit: limitParam,
              totalPages: Math.ceil((count || 0) / limitParam)
            }
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /insurance-claims - Create insurance claim
      case path === '/insurance-claims' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const claimData = body as InsuranceClaimRequest;

        // Generate claim number
        const claimNumber = `CLM${new Date().getFullYear()}${Date.now().toString().slice(-6)}`;

        const { data, error } = await supabase
          .from('insurance_claims')
          .insert([{
            ...claimData,
            claim_number: claimNumber,
            submitted_date: new Date().toISOString(),
            status: 'pending'
          }])
          .select()
          .single();

        if (error) {
          console.error('Error creating insurance claim:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { claim: data } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /services - List billing services
      case path === '/services' && method === 'GET': {
        const { data, error } = await supabase
          .from('medical_services')
          .select('*')
          .order('category', { ascending: true });

        if (error) {
          console.error('Error fetching billing services:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { services: data || [] } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /stats - Get billing statistics
      case path === '/stats' && method === 'GET': {
        const dateFromParam = url.searchParams.get('date_from') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const dateToParam = url.searchParams.get('date_to') || new Date().toISOString().split('T')[0];

        // Get invoices in date range
        const { data: invoices, error: invoicesError } = await supabase
          .from('billing_invoices')
          .select('*')
          .gte('service_date', dateFromParam)
          .lte('service_date', dateToParam);

        if (invoicesError) {
          console.error('Error fetching billing stats:', invoicesError);
          return new Response(
            JSON.stringify({ success: false, error: invoicesError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Get payments in date range
        const { data: payments, error: paymentsError } = await supabase
          .from('billing_payments')
          .select('*')
          .gte('payment_date', dateFromParam)
          .lte('payment_date', dateToParam);

        if (paymentsError) {
          console.error('Error fetching payment stats:', paymentsError);
          return new Response(
            JSON.stringify({ success: false, error: paymentsError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const stats = {
          totalInvoices: invoices?.length || 0,
          totalRevenue: invoices?.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) || 0,
          totalCollected: payments?.reduce((sum, pay) => sum + (pay.amount || 0), 0) || 0,
          totalOutstanding: invoices?.reduce((sum, inv) => sum + (inv.balance_amount || 0), 0) || 0,
          paidInvoices: invoices?.filter(inv => inv.status === 'paid')?.length || 0,
          overdueInvoices: invoices?.filter(inv => {
            return new Date(inv.due_date) < new Date() && (inv.balance_amount || 0) > 0;
          })?.length || 0,
          averageInvoiceAmount: invoices?.length ? 
            (invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) / invoices.length) : 0
        };

        return new Response(
          JSON.stringify({ success: true, data: { stats } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Default case - endpoint not found
      default: {
        return new Response(
          JSON.stringify({ success: false, error: `Endpoint not found: ${method} ${path}` }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
  } catch (error) {
    console.error('Billing API Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Internal server error',
        details: error.message
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});