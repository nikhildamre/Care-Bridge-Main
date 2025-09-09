import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

interface InsuranceProviderRequest {
  name: string;
  type: 'government' | 'private' | 'self-pay';
  phone: string;
  email?: string;
  website?: string;
  address?: string;
  eligibility_endpoint?: string;
  claims_endpoint?: string;
  auth_required: boolean;
  copay_required: boolean;
  deductible_info?: string;
  coverage_details?: string;
  network_providers?: string[];
}

interface PatientInsuranceRequest {
  patient_id: string;
  provider_id: string;
  policy_number: string;
  group_number?: string;
  subscriber_name: string;
  subscriber_id?: string;
  relationship_to_subscriber: 'self' | 'spouse' | 'child' | 'other';
  effective_date: string;
  expiration_date?: string;
  copay_amount?: number;
  deductible_amount?: number;
  deductible_met?: number;
  out_of_pocket_max?: number;
  out_of_pocket_met?: number;
  is_primary: boolean;
  is_active: boolean;
}

interface AuthRequestData {
  patient_id: string;
  insurance_id: string;
  service_codes: string[];
  service_description: string;
  service_date: string;
  provider_id: string;
  diagnosis_codes: string[];
  clinical_notes?: string;
  submitted_by: string;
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

    console.log(`Insurance API: ${method} ${path}`);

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
      // GET /providers - List insurance providers
      case path === '/providers' && method === 'GET': {
        const { data, error } = await supabase
          .from('insurance_providers')
          .select('*')
          .order('name', { ascending: true });

        if (error) {
          console.error('Error fetching insurance providers:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { providers: data || [] } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /providers - Create insurance provider
      case path === '/providers' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const providerData = body as InsuranceProviderRequest;

        // Validate required fields
        const requiredFields = ['name', 'type', 'phone'];
        for (const field of requiredFields) {
          if (!providerData[field as keyof InsuranceProviderRequest]) {
            return new Response(
              JSON.stringify({ success: false, error: `Missing required field: ${field}` }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }

        const { data, error } = await supabase
          .from('insurance_providers')
          .insert([providerData])
          .select()
          .single();

        if (error) {
          console.error('Error creating insurance provider:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { provider: data } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /patient/:patient_id - Get patient insurance
      case path.match(/^\/patient\/(.+)$/) && method === 'GET': {
        const patientId = path.split('/')[2];

        const { data, error } = await supabase
          .from('patient_insurance')
          .select(`
            *,
            insurance_providers (
              id,
              name,
              type,
              phone,
              auth_required,
              copay_required
            )
          `)
          .eq('patient_id', patientId)
          .eq('is_active', true)
          .order('is_primary', { ascending: false });

        if (error) {
          console.error('Error fetching patient insurance:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { insurance: data || [] } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /patient - Add patient insurance
      case path === '/patient' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const insuranceData = body as PatientInsuranceRequest;

        // Validate required fields
        const requiredFields = ['patient_id', 'provider_id', 'policy_number', 'subscriber_name', 'relationship_to_subscriber', 'effective_date'];
        for (const field of requiredFields) {
          if (!insuranceData[field as keyof PatientInsuranceRequest]) {
            return new Response(
              JSON.stringify({ success: false, error: `Missing required field: ${field}` }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }

        // If this is set as primary, update other insurance records for this patient
        if (insuranceData.is_primary) {
          await supabase
            .from('patient_insurance')
            .update({ is_primary: false })
            .eq('patient_id', insuranceData.patient_id);
        }

        const { data, error } = await supabase
          .from('patient_insurance')
          .insert([{
            ...insuranceData,
            verification_status: 'pending'
          }])
          .select(`
            *,
            insurance_providers (
              id,
              name,
              type,
              phone,
              auth_required,
              copay_required
            )
          `)
          .single();

        if (error) {
          console.error('Error adding patient insurance:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { insurance: data } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // PUT /patient/:insurance_id - Update patient insurance
      case path.match(/^\/patient\/(.+)$/) && method === 'PUT': {
        const insuranceId = path.split('/')[2];
        if (!insuranceId || !body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Insurance ID and request body are required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const updates = body as Partial<PatientInsuranceRequest>;

        // If setting as primary, update other insurance records for this patient
        if (updates.is_primary) {
          const { data: currentInsurance } = await supabase
            .from('patient_insurance')
            .select('patient_id')
            .eq('id', insuranceId)
            .single();

          if (currentInsurance) {
            await supabase
              .from('patient_insurance')
              .update({ is_primary: false })
              .eq('patient_id', currentInsurance.patient_id)
              .neq('id', insuranceId);
          }
        }

        const { data, error } = await supabase
          .from('patient_insurance')
          .update({
            ...updates,
            updated_at: new Date().toISOString()
          })
          .eq('id', insuranceId)
          .select(`
            *,
            insurance_providers (
              id,
              name,
              type,
              phone,
              auth_required,
              copay_required
            )
          `)
          .single();

        if (error) {
          console.error('Error updating patient insurance:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { insurance: data } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // DELETE /patient/:insurance_id - Delete patient insurance
      case path.match(/^\/patient\/(.+)$/) && method === 'DELETE': {
        const insuranceId = path.split('/')[2];

        if (!insuranceId) {
          return new Response(
            JSON.stringify({ success: false, error: 'Insurance ID is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { data, error } = await supabase
          .from('patient_insurance')
          .update({
            is_active: false,
            updated_at: new Date().toISOString()
          })
          .eq('id', insuranceId)
          .select()
          .single();

        if (error) {
          console.error('Error deactivating patient insurance:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { insurance: data } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /verify/:insurance_id - Verify insurance
      case path.match(/^\/verify\/(.+)$/) && method === 'POST': {
        const insuranceId = path.split('/')[2];

        // Get insurance details
        const { data: insurance, error: insuranceError } = await supabase
          .from('patient_insurance')
          .select(`
            *,
            insurance_providers (*),
            patients (*)
          `)
          .eq('id', insuranceId)
          .single();

        if (insuranceError || !insurance) {
          return new Response(
            JSON.stringify({ success: false, error: 'Insurance record not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Simulate insurance verification (in real implementation, this would call insurance API)
        const verificationResult = {
          status: 'active',
          eligibility_confirmed: true,
          benefits_confirmed: true,
          copay_amount: insurance.copay_amount,
          deductible_remaining: Math.max(0, (insurance.deductible_amount || 0) - (insurance.deductible_met || 0)),
          out_of_pocket_remaining: Math.max(0, (insurance.out_of_pocket_max || 0) - (insurance.out_of_pocket_met || 0)),
          prior_auth_required: insurance.insurance_providers?.auth_required || false,
          covered_services: ['99213', '99214', '99215', '80053', '85025'], // Sample covered services
          non_covered_services: [],
          response_data: {
            verification_date: new Date().toISOString(),
            verification_method: 'API',
            provider_response: 'SUCCESS'
          }
        };

        // Create verification record
        const { data: verification, error: verificationError } = await supabase
          .from('insurance_verifications')
          .insert([{
            patient_insurance_id: insuranceId,
            verification_date: new Date().toISOString(),
            status: verificationResult.status,
            eligibility_confirmed: verificationResult.eligibility_confirmed,
            benefits_confirmed: verificationResult.benefits_confirmed,
            copay_amount: verificationResult.copay_amount,
            deductible_remaining: verificationResult.deductible_remaining,
            out_of_pocket_remaining: verificationResult.out_of_pocket_remaining,
            prior_auth_required: verificationResult.prior_auth_required,
            covered_services: verificationResult.covered_services,
            non_covered_services: verificationResult.non_covered_services,
            verified_by: 'system', // In real implementation, this would be the user ID
            response_data: verificationResult.response_data
          }])
          .select()
          .single();

        if (verificationError) {
          console.error('Error creating verification record:', verificationError);
          return new Response(
            JSON.stringify({ success: false, error: verificationError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Update insurance verification status
        await supabase
          .from('patient_insurance')
          .update({
            verification_status: 'verified',
            verification_date: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', insuranceId);

        return new Response(
          JSON.stringify({ 
            success: true, 
            data: { 
              verification,
              result: verificationResult
            } 
          }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /verification/:verification_id - Get verification details
      case path.match(/^\/verification\/(.+)$/) && method === 'GET': {
        const verificationId = path.split('/')[2];

        const { data, error } = await supabase
          .from('insurance_verifications')
          .select(`
            *,
            patient_insurance (
              *,
              patients (*),
              insurance_providers (*)
            )
          `)
          .eq('id', verificationId)
          .single();

        if (error) {
          console.error('Error fetching verification details:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { verification: data } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /eligibility - Check eligibility
      case path === '/eligibility' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { patient_insurance_id, service_codes } = body;

        // Get insurance details
        const { data: insurance, error: insuranceError } = await supabase
          .from('patient_insurance')
          .select(`
            *,
            insurance_providers (*)
          `)
          .eq('id', patient_insurance_id)
          .single();

        if (insuranceError || !insurance) {
          return new Response(
            JSON.stringify({ success: false, error: 'Insurance record not found' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Simulate eligibility check (in real implementation, this would call insurance API)
        const eligibilityResult = {
          eligible: true,
          coverage_percentage: 80,
          copay_amount: insurance.copay_amount || 0,
          deductible_remaining: Math.max(0, (insurance.deductible_amount || 0) - (insurance.deductible_met || 0)),
          service_coverage: service_codes.map((code: string) => ({
            code,
            covered: true,
            coverage_percentage: 80,
            prior_auth_required: false
          }))
        };

        return new Response(
          JSON.stringify({ success: true, data: { eligibility: eligibilityResult } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /auth-requests - List authorization requests
      case path === '/auth-requests' && method === 'GET': {
        const patientIdParam = url.searchParams.get('patient_id');
        const statusParam = url.searchParams.get('status');
        const pageParam = parseInt(url.searchParams.get('page') || '1');
        const limitParam = parseInt(url.searchParams.get('limit') || '50');

        let query = supabase
          .from('insurance_auth_requests')
          .select(`
            *,
            patients (
              first_name,
              last_name
            ),
            patient_insurance (
              policy_number,
              insurance_providers (
                name
              )
            ),
            users (
              first_name,
              last_name
            )
          `, { count: 'exact' })
          .order('requested_date', { ascending: false });

        if (patientIdParam) {
          query = query.eq('patient_id', patientIdParam);
        }

        if (statusParam && statusParam !== 'all') {
          query = query.eq('status', statusParam);
        }

        // Pagination
        const from = (pageParam - 1) * limitParam;
        const to = from + limitParam - 1;
        query = query.range(from, to);

        const { data, error, count } = await query;

        if (error) {
          console.error('Error fetching auth requests:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            data: {
              requests: data || [],
              total: count || 0,
              page: pageParam,
              limit: limitParam,
              totalPages: Math.ceil((count || 0) / limitParam)
            }
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /auth-requests - Create authorization request
      case path === '/auth-requests' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const authData = body as AuthRequestData;

        // Validate required fields
        const requiredFields = ['patient_id', 'insurance_id', 'service_codes', 'service_description', 'service_date', 'provider_id', 'diagnosis_codes'];
        for (const field of requiredFields) {
          if (!authData[field as keyof AuthRequestData]) {
            return new Response(
              JSON.stringify({ success: false, error: `Missing required field: ${field}` }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }

        const { data, error } = await supabase
          .from('insurance_auth_requests')
          .insert([{
            ...authData,
            requested_date: new Date().toISOString(),
            status: 'pending'
          }])
          .select(`
            *,
            patients (
              first_name,
              last_name
            ),
            patient_insurance (
              policy_number,
              insurance_providers (
                name
              )
            )
          `)
          .single();

        if (error) {
          console.error('Error creating auth request:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { request: data } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // PUT /auth-requests/:id - Update authorization request
      case path.match(/^\/auth-requests\/(.+)$/) && method === 'PUT': {
        const requestId = path.split('/')[2];
        if (!requestId || !body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request ID and request body are required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const updates = body;

        const { data, error } = await supabase
          .from('insurance_auth_requests')
          .update({
            ...updates,
            updated_at: new Date().toISOString()
          })
          .eq('id', requestId)
          .select()
          .single();

        if (error) {
          console.error('Error updating auth request:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { request: data } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /auth-requests/:id/submit - Submit authorization request
      case path.match(/^\/auth-requests\/(.+)\/submit$/) && method === 'POST': {
        const requestId = path.split('/')[2];

        // Simulate submission to insurance provider
        // In real implementation, this would submit to the insurance provider's API
        
        const authNumber = `AUTH${Date.now().toString().slice(-6)}`;
        const isApproved = Math.random() > 0.3; // 70% approval rate for demo

        const updates = {
          status: isApproved ? 'approved' : 'denied',
          auth_number: isApproved ? authNumber : undefined,
          approved_units: isApproved ? 1 : undefined,
          expiration_date: isApproved ? 
            new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString() : undefined,
          denial_reason: !isApproved ? 'Service not covered under current policy' : undefined,
          reviewer_notes: isApproved ? 'Approved for requested services' : 'Denied - not medically necessary',
          updated_at: new Date().toISOString()
        };

        const { data, error } = await supabase
          .from('insurance_auth_requests')
          .update(updates)
          .eq('id', requestId)
          .select()
          .single();

        if (error) {
          console.error('Error submitting auth request:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ 
            success: true, 
            data: { 
              request: data,
              message: isApproved ? 'Authorization approved' : 'Authorization denied'
            } 
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /stats - Get insurance statistics
      case path === '/stats' && method === 'GET': {
        const dateFromParam = url.searchParams.get('date_from') || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const dateToParam = url.searchParams.get('date_to') || new Date().toISOString().split('T')[0];

        // Get verification stats
        const { data: verifications, error: verificationsError } = await supabase
          .from('insurance_verifications')
          .select('*')
          .gte('verification_date', dateFromParam)
          .lte('verification_date', dateToParam);

        // Get auth request stats
        const { data: authRequests, error: authError } = await supabase
          .from('insurance_auth_requests')
          .select('*')
          .gte('requested_date', dateFromParam)
          .lte('requested_date', dateToParam);

        // Get active insurance policies
        const { data: activePolicies, error: policiesError } = await supabase
          .from('patient_insurance')
          .select('*')
          .eq('is_active', true);

        if (verificationsError || authError || policiesError) {
          console.error('Error fetching insurance stats:', verificationsError || authError || policiesError);
          return new Response(
            JSON.stringify({ success: false, error: 'Failed to fetch statistics' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const stats = {
          totalVerifications: verifications?.length || 0,
          successfulVerifications: verifications?.filter(v => v.eligibility_confirmed)?.length || 0,
          totalAuthRequests: authRequests?.length || 0,
          approvedAuthRequests: authRequests?.filter(req => req.status === 'approved')?.length || 0,
          deniedAuthRequests: authRequests?.filter(req => req.status === 'denied')?.length || 0,
          pendingAuthRequests: authRequests?.filter(req => req.status === 'pending')?.length || 0,
          activePolicies: activePolicies?.length || 0,
          verifiedPolicies: activePolicies?.filter(policy => policy.verification_status === 'verified')?.length || 0,
          expiringSoon: activePolicies?.filter(policy => {
            if (!policy.expiration_date) return false;
            const expirationDate = new Date(policy.expiration_date);
            const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
            return expirationDate <= thirtyDaysFromNow;
          })?.length || 0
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
    console.error('Insurance API Error:', error);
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