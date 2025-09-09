import { supabase } from '../supabase/client';

export interface InsuranceProvider {
  id: string;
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
  created_at?: string;
  updated_at?: string;
}

export interface PatientInsurance {
  id: string;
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
  verification_status: 'pending' | 'verified' | 'denied' | 'expired';
  verification_date?: string;
  verification_notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface InsuranceVerification {
  id: string;
  patient_insurance_id: string;
  verification_date: string;
  status: 'active' | 'inactive' | 'suspended' | 'terminated';
  eligibility_confirmed: boolean;
  benefits_confirmed: boolean;
  copay_amount?: number;
  deductible_remaining?: number;
  out_of_pocket_remaining?: number;
  prior_auth_required: boolean;
  covered_services: string[];
  non_covered_services: string[];
  notes?: string;
  verified_by: string;
  response_data?: any;
  created_at?: string;
}

export interface InsuranceAuthRequest {
  id: string;
  patient_id: string;
  insurance_id: string;
  service_codes: string[];
  service_description: string;
  requested_date: string;
  service_date: string;
  provider_id: string;
  diagnosis_codes: string[];
  clinical_notes?: string;
  status: 'pending' | 'approved' | 'denied' | 'expired';
  auth_number?: string;
  approved_units?: number;
  expiration_date?: string;
  denial_reason?: string;
  reviewer_notes?: string;
  submitted_by: string;
  created_at?: string;
  updated_at?: string;
}

export interface InsuranceFilter {
  patient_id?: string;
  provider_id?: string;
  status?: string;
  is_active?: boolean;
  page?: number;
  limit?: number;
}

class InsuranceAPI {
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
          'Authorization': `Bearer demo-token-insurance-${Date.now()}`,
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
      console.error(`Insurance API call failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Insurance Providers
  async getInsuranceProviders() {
    try {
      const result = await this.callAPI('/insurance/providers', { method: 'GET' });
      return result;
    } catch (error) {
      console.error('Error in getInsuranceProviders:', error);
      return { success: false, error: 'Failed to fetch insurance providers', data: null };
    }
  }

  async createInsuranceProvider(providerData: Partial<InsuranceProvider>) {
    try {
      const result = await this.callAPI('/insurance/providers', {
        method: 'POST',
        body: JSON.stringify(providerData)
      });
      
      return result;
    } catch (error) {
      console.error('Error in createInsuranceProvider:', error);
      return { success: false, error: 'Failed to create insurance provider', data: null };
    }
  }

  // Patient Insurance
  async getPatientInsurance(patientId: string) {
    try {
      const result = await this.callAPI(`/insurance/patient/${patientId}`, { method: 'GET' });
      return result;
    } catch (error) {
      console.error('Error in getPatientInsurance:', error);
      return { success: false, error: 'Failed to fetch patient insurance', data: null };
    }
  }

  async addPatientInsurance(insuranceData: Partial<PatientInsurance>) {
    try {
      const result = await this.callAPI('/insurance/patient', {
        method: 'POST',
        body: JSON.stringify(insuranceData)
      });
      
      return result;
    } catch (error) {
      console.error('Error in addPatientInsurance:', error);
      return { success: false, error: 'Failed to add patient insurance', data: null };
    }
  }

  async updatePatientInsurance(insuranceId: string, updates: Partial<PatientInsurance>) {
    try {
      const result = await this.callAPI(`/insurance/patient/${insuranceId}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      
      return result;
    } catch (error) {
      console.error('Error in updatePatientInsurance:', error);
      return { success: false, error: 'Failed to update patient insurance', data: null };
    }
  }

  async deletePatientInsurance(insuranceId: string) {
    try {
      const result = await this.callAPI(`/insurance/patient/${insuranceId}`, {
        method: 'DELETE'
      });
      
      return result;
    } catch (error) {
      console.error('Error in deletePatientInsurance:', error);
      return { success: false, error: 'Failed to delete patient insurance', data: null };
    }
  }

  // Insurance Verification
  async verifyInsurance(patientInsuranceId: string) {
    try {
      const result = await this.callAPI(`/insurance/verify/${patientInsuranceId}`, {
        method: 'POST'
      });
      
      return result;
    } catch (error) {
      console.error('Error in verifyInsurance:', error);
      return { success: false, error: 'Failed to verify insurance', data: null };
    }
  }

  async getInsuranceVerification(verificationId: string) {
    try {
      const result = await this.callAPI(`/insurance/verification/${verificationId}`, {
        method: 'GET'
      });
      
      return result;
    } catch (error) {
      console.error('Error in getInsuranceVerification:', error);
      return { success: false, error: 'Failed to get verification details', data: null };
    }
  }

  async checkEligibility(patientInsuranceId: string, serviceCodes: string[]) {
    try {
      const result = await this.callAPI('/insurance/eligibility', {
        method: 'POST',
        body: JSON.stringify({
          patient_insurance_id: patientInsuranceId,
          service_codes: serviceCodes
        })
      });
      
      return result;
    } catch (error) {
      console.error('Error in checkEligibility:', error);
      return { success: false, error: 'Failed to check eligibility', data: null };
    }
  }

  // Prior Authorization
  async getAuthRequests(patientId?: string, status?: string) {
    try {
      const params = new URLSearchParams();
      if (patientId) params.append('patient_id', patientId);
      if (status) params.append('status', status);

      const queryString = params.toString();
      const endpoint = `/insurance/auth-requests${queryString ? `?${queryString}` : ''}`;
      
      const result = await this.callAPI(endpoint, { method: 'GET' });
      return result;
    } catch (error) {
      console.error('Error in getAuthRequests:', error);
      return { success: false, error: 'Failed to fetch authorization requests', data: null };
    }
  }

  async createAuthRequest(authData: Partial<InsuranceAuthRequest>) {
    try {
      const result = await this.callAPI('/insurance/auth-requests', {
        method: 'POST',
        body: JSON.stringify(authData)
      });
      
      return result;
    } catch (error) {
      console.error('Error in createAuthRequest:', error);
      return { success: false, error: 'Failed to create authorization request', data: null };
    }
  }

  async updateAuthRequest(authId: string, updates: Partial<InsuranceAuthRequest>) {
    try {
      const result = await this.callAPI(`/insurance/auth-requests/${authId}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      
      return result;
    } catch (error) {
      console.error('Error in updateAuthRequest:', error);
      return { success: false, error: 'Failed to update authorization request', data: null };
    }
  }

  async submitAuthRequest(authId: string) {
    try {
      const result = await this.callAPI(`/insurance/auth-requests/${authId}/submit`, {
        method: 'POST'
      });
      
      return result;
    } catch (error) {
      console.error('Error in submitAuthRequest:', error);
      return { success: false, error: 'Failed to submit authorization request', data: null };
    }
  }

  // Insurance Statistics
  async getInsuranceStats(dateFrom?: string, dateTo?: string) {
    try {
      const params = new URLSearchParams();
      if (dateFrom) params.append('date_from', dateFrom);
      if (dateTo) params.append('date_to', dateTo);

      const queryString = params.toString();
      const endpoint = `/insurance/stats${queryString ? `?${queryString}` : ''}`;
      
      const result = await this.callAPI(endpoint, { method: 'GET' });
      return result;
    } catch (error) {
      console.error('Error in getInsuranceStats:', error);
      return { success: false, error: 'Failed to fetch insurance statistics', data: null };
    }
  }

  // Generate mock data for demo mode
  generateMockData() {
    const today = new Date();
    const futureDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    
    return {
      providers: [
        {
          id: 'PROV001',
          name: 'Blue Cross Blue Shield',
          type: 'private' as const,
          phone: '1-800-BCBS-123',
          email: 'claims@bcbs.com',
          website: 'https://www.bcbs.com',
          auth_required: true,
          copay_required: true,
          coverage_details: 'Full medical coverage with $25 copay'
        },
        {
          id: 'PROV002',
          name: 'Aetna',
          type: 'private' as const,
          phone: '1-800-AETNA-01',
          email: 'support@aetna.com',
          website: 'https://www.aetna.com',
          auth_required: false,
          copay_required: true,
          coverage_details: 'PPO plan with $30 copay'
        },
        {
          id: 'PROV003',
          name: 'Medicare',
          type: 'government' as const,
          phone: '1-800-MEDICARE',
          auth_required: false,
          copay_required: false,
          coverage_details: 'Federal health insurance program'
        }
      ],
      patientInsurance: [
        {
          id: 'PI001',
          patient_id: 'P001',
          provider_id: 'PROV001',
          policy_number: 'BCBS123456789',
          group_number: 'GRP001',
          subscriber_name: 'John Smith',
          relationship_to_subscriber: 'self' as const,
          effective_date: today.toISOString().split('T')[0],
          expiration_date: futureDate.toISOString().split('T')[0],
          copay_amount: 25,
          deductible_amount: 1000,
          deductible_met: 250,
          is_primary: true,
          is_active: true,
          verification_status: 'verified' as const,
          verification_date: today.toISOString()
        },
        {
          id: 'PI002',
          patient_id: 'P002',
          provider_id: 'PROV002',
          policy_number: 'AET987654321',
          subscriber_name: 'Maria Garcia',
          relationship_to_subscriber: 'self' as const,
          effective_date: today.toISOString().split('T')[0],
          expiration_date: futureDate.toISOString().split('T')[0],
          copay_amount: 30,
          deductible_amount: 500,
          deductible_met: 0,
          is_primary: true,
          is_active: true,
          verification_status: 'verified' as const,
          verification_date: today.toISOString()
        }
      ],
      verifications: [
        {
          id: 'VER001',
          patient_insurance_id: 'PI001',
          verification_date: today.toISOString(),
          status: 'active' as const,
          eligibility_confirmed: true,
          benefits_confirmed: true,
          copay_amount: 25,
          deductible_remaining: 750,
          prior_auth_required: false,
          covered_services: ['99213', '99214', '80053'],
          non_covered_services: [],
          verified_by: 'system'
        }
      ],
      authRequests: [
        {
          id: 'AUTH001',
          patient_id: 'P001',
          insurance_id: 'PI001',
          service_codes: ['99215'],
          service_description: 'Complex office visit',
          requested_date: today.toISOString(),
          service_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          provider_id: 'D001',
          diagnosis_codes: ['Z00.00'],
          status: 'pending' as const,
          submitted_by: 'R001'
        }
      ]
    };
  }
}

export const insuranceApi = new InsuranceAPI();