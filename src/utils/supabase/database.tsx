import { projectId, publicAnonKey } from './info';
import { SAMPLE_PATIENTS, SAMPLE_DEMO_USERS } from '../../constants/sampleData';

// Import singleton Supabase client to prevent multiple instances
import { supabase } from './client';

// Base API URL
const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-c5f7f431`;

// Track if we're in offline mode
let isOfflineMode = false;
let offlineModeDetected = false;

// Helper function to make authenticated API calls with fallback
async function apiCall(endpoint: string, options: RequestInit = {}) {
  // If we're definitely in offline mode, throw immediately
  if (isOfflineMode) {
    throw new Error('System is in offline mode - backend unavailable');
  }

  try {
    // Try to get session with error handling
    let session = null;
    try {
      const sessionResult = await supabase.auth.getSession();
      session = sessionResult.data?.session;
    } catch (sessionError) {
      console.warn('Failed to get session, using anonymous key:', sessionError);
    }
    
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session?.access_token || publicAnonKey}`,
      ...options.headers,
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      // Handle specific error cases
      if (response.status === 401) {
        if (!offlineModeDetected) {
          console.log('🔒 Authentication not available, using demo mode');
          isOfflineMode = true;
          offlineModeDetected = true;
        }
        throw new Error('Authentication not available - using demo mode');
      }
      
      const errorData = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return response.json();
  } catch (error: any) {
    // Detect network/timeout errors and switch to offline mode
    if (error.name === 'AbortError' || 
        error.message.includes('Failed to fetch') ||
        error.message.includes('NetworkError') ||
        error.message.includes('timeout') ||
        error.message.includes('Authentication failed') ||
        error.message.includes('Invalid token')) {
      
      if (!offlineModeDetected) {
        console.log('📱 Backend unavailable, switching to demo mode');
        isOfflineMode = true;
        offlineModeDetected = true;
      }
    }
    
    throw error;
  }
}

// Fallback data generators for offline mode
const generateFallbackPatients = () => {
  return SAMPLE_PATIENTS.map(patient => ({
    ...patient,
    id: patient.id || `fallback-${Math.random().toString(36).substr(2, 9)}`,
    emergency_contacts: [],
    insurance_info: [],
    allergies: [],
    conditions: [],
    medications: [],
    vitals: [],
    appointments: [],
    lab_orders: [],
    prescriptions: [],
    invoices: []
  }));
};

const generateFallbackResponse = (data: any, message = 'Using sample data for demonstration') => {
  // Only log if not in demo mode to reduce console noise
  if (message.includes('offline mode')) {
    console.info('📱 Demo mode active - using sample data');
  }
  return data;
};

// Auth API with offline handling
export const authAPI = {
  async signUp(userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role: string;
    hospitalId: string;
    department?: string;
    licenseNumber?: string;
  }) {
    try {
      return await apiCall('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
    } catch (error) {
      if (isOfflineMode) {
        throw new Error('Account creation not available in offline mode');
      }
      throw error;
    }
  },

  async signIn(email: string, password: string) {
    try {
      return await apiCall('/auth/signin', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
    } catch (error) {
      if (isOfflineMode) {
        // Check if it's a demo user
        const demoUser = SAMPLE_DEMO_USERS[email as keyof typeof SAMPLE_DEMO_USERS];
        if (demoUser && password === 'demo123') {
          return generateFallbackResponse({
            user: { id: demoUser.id, email: demoUser.email },
            profile: demoUser,
            session: { access_token: 'demo-token' }
          }, 'Using demo credentials in offline mode');
        }
        throw new Error('Authentication not available in offline mode');
      }
      throw error;
    }
  },

  async forgotPassword(email: string) {
    if (isOfflineMode) {
      throw new Error('Password reset not available in offline mode');
    }
    return apiCall('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async updatePassword(password: string) {
    if (isOfflineMode) {
      throw new Error('Password update not available in offline mode');
    }
    return apiCall('/auth/update-password', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },

  async signOut() {
    try {
      return await supabase.auth.signOut();
    } catch (error) {
      // Signout should always work locally
      console.warn('Supabase signout failed, clearing local session');
      return { error: null };
    }
  },

  async getSession() {
    try {
      return await supabase.auth.getSession();
    } catch (error) {
      console.warn('Failed to get session, returning empty session');
      return { data: { session: null }, error: null };
    }
  },

  onAuthStateChange(callback: (event: string, session: any) => void) {
    try {
      return supabase.auth.onAuthStateChange(callback);
    } catch (error) {
      console.warn('Auth state change listener failed');
      return { data: { subscription: { unsubscribe: () => {} } } };
    }
  }
};

// User Profile API with offline handling
export const profileAPI = {
  async getProfile() {
    try {
      return await apiCall('/profile');
    } catch (error) {
      if (isOfflineMode) {
        const demoUser = localStorage.getItem('carebridge_demo_user');
        if (demoUser) {
          return generateFallbackResponse({ profile: JSON.parse(demoUser) });
        }
        throw new Error('Profile not available in offline mode');
      }
      throw error;
    }
  },

  async updateProfile(updates: any) {
    try {
      return await apiCall('/profile', {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    } catch (error) {
      if (isOfflineMode) {
        const demoUser = localStorage.getItem('carebridge_demo_user');
        if (demoUser) {
          const updatedUser = { ...JSON.parse(demoUser), ...updates };
          localStorage.setItem('carebridge_demo_user', JSON.stringify(updatedUser));
          return generateFallbackResponse({ profile: updatedUser });
        }
        throw new Error('Profile update not available in offline mode');
      }
      throw error;
    }
  }
};

// Patient API with offline handling
export const patientAPI = {
  async getPatients(params: {
    search?: string;
    status?: string;
    limit?: number;
    offset?: number;
  } = {}) {
    try {
      const queryString = new URLSearchParams(params as any).toString();
      return await apiCall(`/patients?${queryString}`);
    } catch (error) {
      if (isOfflineMode) {
        let patients = generateFallbackPatients();
        
        // Apply search filter if provided
        if (params.search) {
          const search = params.search.toLowerCase();
          patients = patients.filter(patient => 
            patient.firstName.toLowerCase().includes(search) ||
            patient.lastName.toLowerCase().includes(search) ||
            patient.mrn.toLowerCase().includes(search)
          );
        }
        
        // Apply status filter if provided
        if (params.status) {
          patients = patients.filter(patient => patient.status === params.status);
        }
        
        return generateFallbackResponse({ patients });
      }
      throw error;
    }
  },

  async getPatient(id: string) {
    try {
      return await apiCall(`/patients/${id}`);
    } catch (error) {
      if (isOfflineMode) {
        const patients = generateFallbackPatients();
        const patient = patients.find(p => p.id === id);
        if (patient) {
          return generateFallbackResponse({ patient });
        }
        throw new Error('Patient not found in offline mode');
      }
      throw error;
    }
  },

  async createPatient(patientData: any) {
    if (isOfflineMode) {
      throw new Error('Patient creation not available in offline mode');
    }
    return apiCall('/patients', {
      method: 'POST',
      body: JSON.stringify(patientData),
    });
  },

  async updatePatient(id: string, updates: any) {
    if (isOfflineMode) {
      throw new Error('Patient updates not available in offline mode');
    }
    return apiCall(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async addEmergencyContact(patientId: string, contactData: any) {
    if (isOfflineMode) {
      throw new Error('Emergency contact management not available in offline mode');
    }
    return apiCall(`/patients/${patientId}/emergency-contacts`, {
      method: 'POST',
      body: JSON.stringify(contactData),
    });
  },

  async addInsurance(patientId: string, insuranceData: any) {
    if (isOfflineMode) {
      throw new Error('Insurance management not available in offline mode');
    }
    return apiCall(`/patients/${patientId}/insurance`, {
      method: 'POST',
      body: JSON.stringify(insuranceData),
    });
  }
};

// Simplified APIs for offline mode - just return empty arrays or throw errors
const createOfflineAPI = (apiName: string) => ({
  async getAppointments() { return generateFallbackResponse({ appointments: [] }, `${apiName} not available in offline mode`); },
  async createAppointment() { throw new Error(`${apiName} creation not available in offline mode`); },
  async updateAppointment() { throw new Error(`${apiName} updates not available in offline mode`); },
  async deleteAppointment() { throw new Error(`${apiName} deletion not available in offline mode`); }
});

// Appointment API
export const appointmentAPI = {
  async getAppointments(params: any = {}) {
    try {
      const queryString = new URLSearchParams(params).toString();
      return await apiCall(`/appointments?${queryString}`);
    } catch (error) {
      if (isOfflineMode) {
        return generateFallbackResponse({ appointments: [] });
      }
      throw error;
    }
  },

  async createAppointment(appointmentData: any) {
    if (isOfflineMode) {
      throw new Error('Appointment creation not available in offline mode');
    }
    return apiCall('/appointments', {
      method: 'POST',
      body: JSON.stringify(appointmentData),
    });
  },

  async updateAppointment(id: string, updates: any) {
    if (isOfflineMode) {
      throw new Error('Appointment updates not available in offline mode');
    }
    return apiCall(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async deleteAppointment(id: string) {
    if (isOfflineMode) {
      throw new Error('Appointment deletion not available in offline mode');
    }
    return apiCall(`/appointments/${id}`, {
      method: 'DELETE',
    });
  }
};

// Create offline-compatible APIs for other services
export const vitalsAPI = createOfflineAPI('Vitals');
export const labAPI = createOfflineAPI('Lab Orders');
export const prescriptionAPI = createOfflineAPI('Prescriptions');
export const billingAPI = createOfflineAPI('Billing');
export const userAPI = createOfflineAPI('User Management');
export const auditAPI = createOfflineAPI('Audit Logs');

// Simple APIs
export const analyticsAPI = {
  async getDashboardStats() {
    if (isOfflineMode) {
      return generateFallbackResponse({
        stats: {
          totalPatients: 5,
          todaysAppointments: 3,
          pendingLabOrders: 2,
          activePrescriptions: 8
        }
      });
    }
    return apiCall('/analytics/dashboard');
  }
};

export const hospitalAPI = {
  async getHospitals() {
    if (isOfflineMode) {
      return generateFallbackResponse({
        hospitals: [
          { id: '1', name: 'Demo Hospital', address: '123 Demo St', is_active: true }
        ]
      });
    }
    return apiCall('/hospitals');
  }
};

// Real-time subscriptions with offline handling
export const subscriptions = {
  onPatientChanges(callback: (payload: any) => void) {
    if (isOfflineMode) {
      console.warn('Real-time subscriptions not available in offline mode');
      return { unsubscribe: () => {} };
    }
    
    try {
      return supabase
        .channel('patients')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'patients' }, callback)
        .subscribe();
    } catch (error) {
      console.warn('Failed to create patient subscription');
      return { unsubscribe: () => {} };
    }
  },

  onAppointmentChanges(callback: (payload: any) => void) {
    if (isOfflineMode) {
      return { unsubscribe: () => {} };
    }
    
    try {
      return supabase
        .channel('appointments')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, callback)
        .subscribe();
    } catch (error) {
      console.warn('Failed to create appointment subscription');
      return { unsubscribe: () => {} };
    }
  },

  onLabOrderChanges(callback: (payload: any) => void) {
    if (isOfflineMode) {
      return { unsubscribe: () => {} };
    }
    
    try {
      return supabase
        .channel('lab_orders')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'lab_orders' }, callback)
        .subscribe();
    } catch (error) {
      return { unsubscribe: () => {} };
    }
  },

  onVitalsChanges(callback: (payload: any) => void) {
    if (isOfflineMode) {
      return { unsubscribe: () => {} };
    }
    
    try {
      return supabase
        .channel('vitals')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'vitals' }, callback)
        .subscribe();
    } catch (error) {
      return { unsubscribe: () => {} };
    }
  },

  unsubscribe(subscription: any) {
    try {
      if (subscription && typeof subscription.unsubscribe === 'function') {
        return subscription.unsubscribe();
      }
      return supabase.removeChannel(subscription);
    } catch (error) {
      console.warn('Failed to unsubscribe:', error);
    }
  }
};

// Health check with timeout
export const healthAPI = {
  async check() {
    if (isOfflineMode) {
      throw new Error('Health check not available in offline mode');
    }
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout
    
    try {
      const response = await fetch(`${API_BASE}/health`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      return response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      if (!offlineModeDetected) {
        isOfflineMode = true;
        offlineModeDetected = true;
      }
      throw error;
    }
  }
};

// Utility functions
export const isOffline = () => isOfflineMode;
export const resetOfflineMode = () => {
  isOfflineMode = false;
  offlineModeDetected = false;
};

export default {
  auth: authAPI,
  profile: profileAPI,
  patient: patientAPI,
  appointment: appointmentAPI,
  vitals: vitalsAPI,
  lab: labAPI,
  prescription: prescriptionAPI,
  billing: billingAPI,
  analytics: analyticsAPI,
  user: userAPI,
  hospital: hospitalAPI,
  audit: auditAPI,
  subscriptions,
  health: healthAPI,
  isOffline,
  resetOfflineMode
};