import { projectId, publicAnonKey } from '../supabase/info';
import { getAuthToken, isDemoMode } from '../auth/demoAuth';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-c5f7f431`;

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Helper function to make API calls with robust auth handling
async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  try {
    // Get authentication token (handles both real and demo modes)
    const authToken = await getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken || publicAnonKey}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: errorText || `HTTP ${response.status}` };
      }
      
      // Handle specific error codes gracefully
      if (response.status === 401) {
        console.log(`🔒 Authentication failed for ${endpoint} - falling back to demo mode`);
        if (isDemoMode()) {
          // Return success with empty data for demo mode
          return { success: true, data: getDefaultDemoData(endpoint) as T };
        }
        return { success: false, error: 'Authentication required' };
      }
      
      if (response.status >= 500) {
        console.log(`🔴 Server error for ${endpoint} - backend may be unavailable`);
        return { success: false, error: 'Backend server unavailable' };
      }
      
      console.log(`⚠️ API call to ${endpoint} returned ${response.status}:`, errorData.error);
      throw new Error(errorData.error || `API call failed: ${response.status}`);
    }

    const data = await response.json();
    console.log(`✅ API call to ${endpoint} succeeded`);
    return { success: true, data };
  } catch (error: any) {
    console.log(`⚠️ API Error [${endpoint}]:`, error.message);
    
    // Provide fallback demo data for common endpoints in demo mode
    if (isDemoMode() && (error.message.includes('Failed to fetch') || error.message.includes('NetworkError'))) {
      console.log(`🎭 Network error in demo mode, returning fallback data for ${endpoint}`);
      return { success: true, data: getDefaultDemoData(endpoint) as T };
    }
    
    return { success: false, error: error.message };
  }
}

// Helper function to provide default demo data for different endpoints
function getDefaultDemoData(endpoint: string): any {
  if (endpoint.includes('/nurse/dashboard')) {
    return {
      summary: {
        assignedPatients: 3,
        pendingMedications: 2,
        criticalAlerts: 1,
        pendingTasks: 4
      }
    };
  }
  
  if (endpoint.includes('/nurse/medications')) {
    return { medications: [] };
  }
  
  if (endpoint.includes('/nurse/alerts')) {
    return { alerts: [] };
  }
  
  if (endpoint.includes('/nurse/tasks')) {
    return { tasks: [] };
  }
  
  if (endpoint.includes('/nurse/vitals')) {
    return { vitals: [] };
  }
  
  if (endpoint.includes('/nurse/notes')) {
    return { notes: [] };
  }
  
  if (endpoint.includes('/nurse/handoffs')) {
    return { handoffs: [] };
  }
  
  // Default empty response
  return {};
}

// Nurse Dashboard API
export const nurseDashboardApi = {
  getDashboardSummary: async () => {
    return apiCall<{
      summary: {
        assignedPatients: number;
        pendingMedications: number;
        criticalAlerts: number;
        pendingTasks: number;
      }
    }>('/nurse/dashboard');
  },

  getAssignments: async (date?: string) => {
    const params = date ? `?date=${date}` : '';
    return apiCall<{ assignments: any[] }>(`/nurse/assignments${params}`);
  }
};

// Medication Administration API
export const medicationApi = {
  getPendingMedications: async (patientId?: string, shiftDate?: string) => {
    const params = new URLSearchParams();
    if (patientId) params.append('patient_id', patientId);
    if (shiftDate) params.append('shift_date', shiftDate);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiCall<{ medications: any[] }>(`/nurse/medications/pending${query}`);
  },

  administerMedication: async (medicationData: {
    medication_id: string;
    patient_id: string;
    administered_time?: string;
    notes?: string;
    reason_for_change?: string;
  }) => {
    return apiCall<{ administration: any }>('/nurse/medications/administer', {
      method: 'POST',
      body: JSON.stringify(medicationData),
    });
  }
};

// Patient Alerts API
export const alertsApi = {
  getAlerts: async (filters?: {
    severity?: string;
    status?: string;
    patient_id?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters?.severity) params.append('severity', filters.severity);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.patient_id) params.append('patient_id', filters.patient_id);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiCall<{ alerts: any[] }>(`/nurse/alerts${query}`);
  },

  createAlert: async (alertData: {
    patient_id: string;
    alert_type: string;
    severity: string;
    message: string;
    requires_immediate_attention?: boolean;
  }) => {
    return apiCall<{ alert: any }>('/nurse/alerts', {
      method: 'POST',
      body: JSON.stringify(alertData),
    });
  },

  acknowledgeAlert: async (alertId: string, notes?: string) => {
    return apiCall<{ alert: any }>(`/nurse/alerts/${alertId}/acknowledge`, {
      method: 'PUT',
      body: JSON.stringify({ notes }),
    });
  }
};

// Nursing Notes API
export const nursingNotesApi = {
  getNotes: async (filters?: {
    patient_id?: string;
    note_type?: string;
    date?: string;
    limit?: number;
    offset?: number;
  }) => {
    const params = new URLSearchParams();
    if (filters?.patient_id) params.append('patient_id', filters.patient_id);
    if (filters?.note_type) params.append('note_type', filters.note_type);
    if (filters?.date) params.append('date', filters.date);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.offset) params.append('offset', filters.offset.toString());
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiCall<{ notes: any[] }>(`/nurse/notes${query}`);
  },

  createNote: async (noteData: {
    patient_id: string;
    note_type: string;
    content: string;
    assessment?: string;
    interventions?: string;
    evaluation?: string;
  }) => {
    return apiCall<{ note: any }>('/nurse/notes', {
      method: 'POST',
      body: JSON.stringify(noteData),
    });
  }
};

// Care Tasks API
export const careTasksApi = {
  getTasks: async (filters?: {
    patient_id?: string;
    status?: string;
    priority?: string;
    date?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters?.patient_id) params.append('patient_id', filters.patient_id);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    if (filters?.date) params.append('date', filters.date);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiCall<{ tasks: any[] }>(`/nurse/tasks${query}`);
  },

  createTask: async (taskData: {
    patient_id: string;
    task_description: string;
    priority: string;
    due_time: string;
    estimated_duration?: number;
    notes?: string;
  }) => {
    return apiCall<{ task: any }>('/nurse/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  },

  completeTask: async (taskId: string, completionNotes?: string) => {
    return apiCall<{ task: any }>(`/nurse/tasks/${taskId}/complete`, {
      method: 'PUT',
      body: JSON.stringify({ completion_notes: completionNotes }),
    });
  }
};

// Shift Handoffs API
export const handoffApi = {
  getHandoffs: async (filters?: {
    shift_date?: string;
    shift_type?: string;
    from_nurse?: string;
    to_nurse?: string;
  }) => {
    const params = new URLSearchParams();
    if (filters?.shift_date) params.append('shift_date', filters.shift_date);
    if (filters?.shift_type) params.append('shift_type', filters.shift_type);
    if (filters?.from_nurse) params.append('from_nurse', filters.from_nurse);
    if (filters?.to_nurse) params.append('to_nurse', filters.to_nurse);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiCall<{ handoffs: any[] }>(`/nurse/handoffs${query}`);
  },

  createHandoff: async (handoffData: {
    to_nurse: string;
    shift_type: string;
    shift_date?: string;
    patient_updates: Array<{
      patient_id: string;
      condition_status: string;
      priority_tasks: string[];
      concerns: string;
      completed_care: string;
    }>;
    general_notes: string;
  }) => {
    return apiCall<{ handoff: any }>('/nurse/handoffs', {
      method: 'POST',
      body: JSON.stringify(handoffData),
    });
  }
};

// Vitals API specific to nurses
export const nurseVitalsApi = {
  getVitals: async (patientId?: string, date?: string) => {
    const params = new URLSearchParams();
    if (patientId) params.append('patient_id', patientId);
    if (date) params.append('date', date);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiCall<{ vitals: any[] }>(`/nurse/vitals${query}`);
  },

  recordVital: async (vitalData: {
    patient_id: string;
    vital_type: string;
    value: string | number;
    unit: string;
    status?: string;
    notes?: string;
  }) => {
    return apiCall<{ vital: any }>('/vitals', {
      method: 'POST',
      body: JSON.stringify(vitalData),
    });
  }
};

// Combined API object for easy importing
export const nurseApi = {
  dashboard: nurseDashboardApi,
  medications: medicationApi,
  alerts: alertsApi,
  notes: nursingNotesApi,
  tasks: careTasksApi,
  handoffs: handoffApi,
  vitals: nurseVitalsApi
};