import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

// Singleton pattern to prevent multiple Supabase client instances
let supabaseInstance: SupabaseClient | null = null;

function createSupabaseClient(): SupabaseClient {
  if (supabaseInstance) {
    return supabaseInstance;
  }

  console.log('🔌 Creating new Supabase client instance');
  
  supabaseInstance = createClient(`https://${projectId}.supabase.co`, publicAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false, // Disable to prevent multiple instances
      storage: typeof window !== 'undefined' ? localStorage : undefined,
      storageKey: 'carebridge-auth-token', // Custom storage key
    },
    db: {
      schema: 'public',
    },
    global: {
      headers: {
        'X-Client-Info': 'carebridge-web@1.0.0',
      },
    },
    realtime: {
      params: {
        eventsPerSecond: 10, // Limit realtime events
      },
    },
  });

  return supabaseInstance;
}

// Create singleton Supabase client
export const supabase = createSupabaseClient();

// Mock API client for development/demo purposes
class ApiClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;

  constructor() {
    this.baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-c5f7f431`;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  private async getAuthHeaders(): Promise<Record<string, string>> {
    const headers = { ...this.defaultHeaders };
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }
    } catch (error) {
      console.log('No active session for API requests');
    }
    
    return headers;
  }

  private async mockRequest<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<{ data: T | null; error: any }> {
    // For demo purposes, return mock data instead of making real API calls
    console.log(`Mock API call: ${endpoint}`, options);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return mock success response
    return { data: null as T, error: null };
  }

  // Authentication methods (mock implementations)
  async signUp(userData: any) {
    console.log('Mock signup:', userData);
    return this.mockRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async signIn(credentials: { email: string; password: string }) {
    console.log('Mock signin:', credentials);
    return this.mockRequest('/auth/signin', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  // Patient methods (mock implementations)
  async getPatients(params?: any) {
    console.log('Mock getPatients:', params);
    return { data: { patients: [] }, error: null };
  }

  async getPatient(id: string) {
    console.log('Mock getPatient:', id);
    return { data: null, error: null };
  }

  async createPatient(patientData: any) {
    console.log('Mock createPatient:', patientData);
    return { data: patientData, error: null };
  }

  async updatePatient(id: string, patientData: any) {
    console.log('Mock updatePatient:', id, patientData);
    return { data: patientData, error: null };
  }

  // Other mock methods...
  async getAppointments(params?: any) {
    return { data: { appointments: [] }, error: null };
  }

  async createAppointment(appointmentData: any) {
    return { data: appointmentData, error: null };
  }

  async updateAppointment(id: string, appointmentData: any) {
    return { data: appointmentData, error: null };
  }

  async recordVitals(vitalsData: any) {
    return { data: vitalsData, error: null };
  }

  async getVitals(patientId: string, params?: any) {
    return { data: { vitals: [] }, error: null };
  }

  async getLabOrders(params?: any) {
    return { data: { labOrders: [] }, error: null };
  }

  async createLabOrder(labOrderData: any) {
    return { data: labOrderData, error: null };
  }

  async getPrescriptions(params?: any) {
    return { data: { prescriptions: [] }, error: null };
  }

  async createPrescription(prescriptionData: any) {
    return { data: prescriptionData, error: null };
  }

  async getInvoices(params?: any) {
    return { data: { invoices: [] }, error: null };
  }

  async createInvoice(invoiceData: any) {
    return { data: invoiceData, error: null };
  }
}

// Create singleton API client
export const apiClient = new ApiClient();

// Mock real-time subscriptions for demo
export class RealtimeSubscriptions {
  private subscriptions: Map<string, any> = new Map();

  subscribeToPatients(callback: (payload: any) => void) {
    console.log('Mock subscription to patients');
    const mockSubscription = { unsubscribe: () => console.log('Unsubscribed from patients') };
    this.subscriptions.set('patients', mockSubscription);
    return mockSubscription;
  }

  subscribeToAppointments(callback: (payload: any) => void) {
    console.log('Mock subscription to appointments');
    const mockSubscription = { unsubscribe: () => console.log('Unsubscribed from appointments') };
    this.subscriptions.set('appointments', mockSubscription);
    return mockSubscription;
  }

  subscribeToVitals(patientId: string, callback: (payload: any) => void) {
    console.log('Mock subscription to vitals for patient:', patientId);
    const mockSubscription = { unsubscribe: () => console.log('Unsubscribed from vitals') };
    this.subscriptions.set(`vitals-${patientId}`, mockSubscription);
    return mockSubscription;
  }

  subscribeToLabOrders(callback: (payload: any) => void) {
    console.log('Mock subscription to lab orders');
    const mockSubscription = { unsubscribe: () => console.log('Unsubscribed from lab orders') };
    this.subscriptions.set('lab-orders', mockSubscription);
    return mockSubscription;
  }

  unsubscribe(channel: string) {
    const subscription = this.subscriptions.get(channel);
    if (subscription && subscription.unsubscribe) {
      subscription.unsubscribe();
    }
    this.subscriptions.delete(channel);
  }

  unsubscribeAll() {
    for (const [channel, subscription] of this.subscriptions) {
      if (subscription && subscription.unsubscribe) {
        subscription.unsubscribe();
      }
    }
    this.subscriptions.clear();
  }
}

// Create singleton realtime subscriptions
export const realtimeSubscriptions = new RealtimeSubscriptions();

// Auth helper functions (using Supabase Auth)
export const auth = {
  async signUp(email: string, password: string, metadata?: any) {
    return supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });
  },

  async signIn(email: string, password: string) {
    return supabase.auth.signInWithPassword({
      email,
      password,
    });
  },

  async signOut() {
    return supabase.auth.signOut();
  },

  async getCurrentUser() {
    return supabase.auth.getUser();
  },

  async getCurrentSession() {
    return supabase.auth.getSession();
  },

  onAuthStateChange(callback: (event: any, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },

  async resetPassword(email: string) {
    return supabase.auth.resetPasswordForEmail(email);
  },
};

// Error handling utility
export function handleSupabaseError(error: any) {
  if (error?.code === 'PGRST301') {
    return 'Record not found';
  }
  
  if (error?.code === 'PGRST204') {
    return 'No records found';
  }
  
  if (error?.code === '23505') {
    return 'A record with this information already exists';
  }
  
  if (error?.code === '23503') {
    return 'Cannot delete record: it is referenced by other records';
  }
  
  return error?.message || 'An unexpected error occurred';
}

// Export types for TypeScript
export type SupabaseClient = typeof supabase;

export default supabase;