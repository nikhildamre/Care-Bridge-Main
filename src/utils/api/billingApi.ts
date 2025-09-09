import { supabase } from '../supabase/client';

export interface BillingInvoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  appointment_id?: string;
  patient_name?: string;
  patient_mrn?: string;
  service_date: string;
  due_date: string;
  total_amount: number;
  paid_amount: number;
  balance_amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'partial';
  services: BillingService[];
  insurance_claim_id?: string;
  payment_method?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BillingService {
  id: string;
  invoice_id?: string;
  code: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  category: string;
  provider_id?: string;
}

export interface BillingPayment {
  id: string;
  invoice_id: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  reference_number?: string;
  transaction_id?: string;
  processor?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  notes?: string;
  created_at?: string;
}

export interface InsuranceClaim {
  id: string;
  patient_id: string;
  invoice_id: string;
  insurance_provider: string;
  policy_number: string;
  group_number?: string;
  claim_number: string;
  auth_number?: string;
  submitted_date: string;
  status: 'pending' | 'submitted' | 'processing' | 'approved' | 'denied' | 'paid';
  claim_amount: number;
  approved_amount?: number;
  paid_amount?: number;
  denial_reason?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface BillingFilter {
  status?: string;
  patient_name?: string;
  date_from?: string;
  date_to?: string;
  insurance_provider?: string;
  page?: number;
  limit?: number;
}

class BillingAPI {
  private async callAPI(endpoint: string, options: RequestInit = {}) {
    try {
      const supabaseUrl = typeof window !== 'undefined' 
        ? (window as any).SUPABASE_URL || import.meta.env?.VITE_SUPABASE_URL
        : 'http://localhost:54321';
      
      const baseUrl = supabaseUrl 
        ? `${supabaseUrl}/functions/v1/make-server-c5f7f431`
        : 'http://localhost:54321/functions/v1/make-server-c5f7f431';

      const response = await fetch(`${baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer demo-token-billing-${Date.now()}`,
          ...options.headers
        },
        ...options
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`Billing API call failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Invoice Management
  async getInvoices(filters: BillingFilter = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filters.status) params.append('status', filters.status);
      if (filters.patient_name) params.append('patient_name', filters.patient_name);
      if (filters.date_from) params.append('date_from', filters.date_from);
      if (filters.date_to) params.append('date_to', filters.date_to);
      if (filters.insurance_provider) params.append('insurance_provider', filters.insurance_provider);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const queryString = params.toString();
      const endpoint = `/billing/invoices${queryString ? `?${queryString}` : ''}`;
      
      const result = await this.callAPI(endpoint, { method: 'GET' });
      return result;
    } catch (error) {
      console.error('Error in getInvoices:', error);
      return { success: false, error: 'Failed to fetch invoices', data: null };
    }
  }

  async createInvoice(invoiceData: Partial<BillingInvoice>) {
    try {
      const result = await this.callAPI('/billing/invoices', {
        method: 'POST',
        body: JSON.stringify(invoiceData)
      });
      
      return result;
    } catch (error) {
      console.error('Error in createInvoice:', error);
      return { success: false, error: 'Failed to create invoice', data: null };
    }
  }

  async updateInvoice(invoiceId: string, updates: Partial<BillingInvoice>) {
    try {
      const result = await this.callAPI(`/billing/invoices/${invoiceId}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      
      return result;
    } catch (error) {
      console.error('Error in updateInvoice:', error);
      return { success: false, error: 'Failed to update invoice', data: null };
    }
  }

  async deleteInvoice(invoiceId: string) {
    try {
      const result = await this.callAPI(`/billing/invoices/${invoiceId}`, {
        method: 'DELETE'
      });
      
      return result;
    } catch (error) {
      console.error('Error in deleteInvoice:', error);
      return { success: false, error: 'Failed to delete invoice', data: null };
    }
  }

  // Payment Management
  async getPayments(invoiceId?: string) {
    try {
      const params = invoiceId ? `?invoice_id=${invoiceId}` : '';
      const result = await this.callAPI(`/billing/payments${params}`, {
        method: 'GET'
      });
      
      return result;
    } catch (error) {
      console.error('Error in getPayments:', error);
      return { success: false, error: 'Failed to fetch payments', data: null };
    }
  }

  async createPayment(paymentData: Partial<BillingPayment>) {
    try {
      const result = await this.callAPI('/billing/payments', {
        method: 'POST',
        body: JSON.stringify(paymentData)
      });
      
      return result;
    } catch (error) {
      console.error('Error in createPayment:', error);
      return { success: false, error: 'Failed to process payment', data: null };
    }
  }

  async processCardPayment(invoiceId: string, amount: number, cardData: any) {
    try {
      const result = await this.callAPI('/billing/payments/card', {
        method: 'POST',
        body: JSON.stringify({
          invoice_id: invoiceId,
          amount,
          card_data: cardData
        })
      });
      
      return result;
    } catch (error) {
      console.error('Error in processCardPayment:', error);
      return { success: false, error: 'Failed to process card payment', data: null };
    }
  }

  async refundPayment(paymentId: string, amount?: number, reason?: string) {
    try {
      const result = await this.callAPI(`/billing/payments/${paymentId}/refund`, {
        method: 'POST',
        body: JSON.stringify({ amount, reason })
      });
      
      return result;
    } catch (error) {
      console.error('Error in refundPayment:', error);
      return { success: false, error: 'Failed to process refund', data: null };
    }
  }

  // Insurance Claims
  async getInsuranceClaims(patientId?: string) {
    try {
      const params = patientId ? `?patient_id=${patientId}` : '';
      const result = await this.callAPI(`/billing/insurance-claims${params}`, {
        method: 'GET'
      });
      
      return result;
    } catch (error) {
      console.error('Error in getInsuranceClaims:', error);
      return { success: false, error: 'Failed to fetch insurance claims', data: null };
    }
  }

  async createInsuranceClaim(claimData: Partial<InsuranceClaim>) {
    try {
      const result = await this.callAPI('/billing/insurance-claims', {
        method: 'POST',
        body: JSON.stringify(claimData)
      });
      
      return result;
    } catch (error) {
      console.error('Error in createInsuranceClaim:', error);
      return { success: false, error: 'Failed to create insurance claim', data: null };
    }
  }

  async updateInsuranceClaim(claimId: string, updates: Partial<InsuranceClaim>) {
    try {
      const result = await this.callAPI(`/billing/insurance-claims/${claimId}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      
      return result;
    } catch (error) {
      console.error('Error in updateInsuranceClaim:', error);
      return { success: false, error: 'Failed to update insurance claim', data: null };
    }
  }

  async submitInsuranceClaim(claimId: string) {
    try {
      const result = await this.callAPI(`/billing/insurance-claims/${claimId}/submit`, {
        method: 'POST'
      });
      
      return result;
    } catch (error) {
      console.error('Error in submitInsuranceClaim:', error);
      return { success: false, error: 'Failed to submit insurance claim', data: null };
    }
  }

  async verifyInsurance(patientId: string, insuranceData: any) {
    try {
      const result = await this.callAPI('/billing/insurance/verify', {
        method: 'POST',
        body: JSON.stringify({
          patient_id: patientId,
          insurance_data: insuranceData
        })
      });
      
      return result;
    } catch (error) {
      console.error('Error in verifyInsurance:', error);
      return { success: false, error: 'Failed to verify insurance', data: null };
    }
  }

  // Billing Services
  async getBillingServices() {
    try {
      const result = await this.callAPI('/billing/services', { method: 'GET' });
      return result;
    } catch (error) {
      console.error('Error in getBillingServices:', error);
      return { success: false, error: 'Failed to fetch billing services', data: null };
    }
  }

  async getBillingStats(dateFrom?: string, dateTo?: string) {
    try {
      const params = new URLSearchParams();
      if (dateFrom) params.append('date_from', dateFrom);
      if (dateTo) params.append('date_to', dateTo);

      const queryString = params.toString();
      const endpoint = `/billing/stats${queryString ? `?${queryString}` : ''}`;
      
      const result = await this.callAPI(endpoint, { method: 'GET' });
      return result;
    } catch (error) {
      console.error('Error in getBillingStats:', error);
      return { success: false, error: 'Failed to fetch billing statistics', data: null };
    }
  }

  // Generate mock data for demo mode
  generateMockData() {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    return {
      invoices: [
        {
          id: 'INV001',
          invoice_number: 'INV-2024-001',
          patient_id: 'P001',
          patient_name: 'John Smith',
          patient_mrn: 'MRN001234',
          service_date: todayStr,
          due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          total_amount: 450.00,
          paid_amount: 25.00,
          balance_amount: 425.00,
          status: 'sent' as const,
          services: [
            {
              id: 'S001',
              code: '99213',
              description: 'Office Visit - Established Patient',
              quantity: 1,
              unit_price: 200.00,
              total_price: 200.00,
              category: 'Consultation'
            },
            {
              id: 'S002',
              code: '80053',
              description: 'Comprehensive Metabolic Panel',
              quantity: 1,
              unit_price: 125.00,
              total_price: 125.00,
              category: 'Laboratory'
            }
          ]
        },
        {
          id: 'INV002',
          invoice_number: 'INV-2024-002',
          patient_id: 'P002',
          patient_name: 'Maria Garcia',
          patient_mrn: 'MRN001235',
          service_date: todayStr,
          due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          total_amount: 300.00,
          paid_amount: 300.00,
          balance_amount: 0.00,
          status: 'paid' as const,
          services: [
            {
              id: 'S003',
              code: '99214',
              description: 'Office Visit - Complex',
              quantity: 1,
              unit_price: 300.00,
              total_price: 300.00,
              category: 'Consultation'
            }
          ]
        }
      ],
      payments: [
        {
          id: 'PAY001',
          invoice_id: 'INV001',
          amount: 25.00,
          payment_method: 'Credit Card',
          payment_date: new Date().toISOString(),
          reference_number: 'CC4567',
          transaction_id: 'TXN123456',
          processor: 'Stripe',
          status: 'completed' as const,
          notes: 'Copay payment'
        },
        {
          id: 'PAY002',
          invoice_id: 'INV002',
          amount: 300.00,
          payment_method: 'Insurance',
          payment_date: new Date().toISOString(),
          reference_number: 'INS789',
          status: 'completed' as const,
          notes: 'Insurance payment - full coverage'
        }
      ],
      insuranceClaims: [
        {
          id: 'CLAIM001',
          patient_id: 'P001',
          invoice_id: 'INV001',
          insurance_provider: 'Blue Cross Blue Shield',
          policy_number: 'BCBS123456789',
          claim_number: 'CLM20240126001',
          auth_number: 'AUTH12345',
          submitted_date: new Date().toISOString(),
          status: 'submitted' as const,
          claim_amount: 425.00,
          approved_amount: 425.00
        }
      ]
    };
  }
}

export const billingApi = new BillingAPI();