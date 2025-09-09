import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from "sonner@2.0.3";
import db from '../utils/supabase/database';

interface UseAppDataReturn {
  patients: any[];
  notifications: any[];
  selectedPatient: any;
  loading: boolean;
  error: string | null;
  isOfflineMode: boolean;
  setSelectedPatient: (patient: any) => void;
  loadInitialData: () => Promise<void>;
  initializeSubscriptions: () => void;
  markNotificationAsRead: (notificationId: string) => void;
  clearAllNotifications: () => void;
  resetData: () => void;
  
  // Patient operations
  createPatient: (patientData: any) => Promise<any>;
  updatePatient: (patientId: string, updates: any) => Promise<any>;
  
  // Appointment operations
  getAppointments: (params?: any) => Promise<any[]>;
  createAppointment: (appointmentData: any) => Promise<any>;
  updateAppointment: (appointmentId: string, updates: any) => Promise<any>;
  
  // Vitals operations
  recordVitals: (vitalData: any) => Promise<any>;
  
  // Lab operations
  getLabOrders: (params?: any) => Promise<any[]>;
  createLabOrder: (orderData: any) => Promise<any>;
  updateLabOrderStatus: (orderId: string, statusData: any) => Promise<any>;
  updateLabTestResults: (testId: string, resultsData: any) => Promise<any>;
  
  // Prescription operations
  getPrescriptions: (params?: any) => Promise<any[]>;
  createPrescription: (prescriptionData: any) => Promise<any>;
  updatePrescription: (prescriptionId: string, updates: any) => Promise<any>;
  
  // Billing operations
  getInvoices: (params?: any) => Promise<any[]>;
  createInvoice: (invoiceData: any) => Promise<any>;
  recordPayment: (invoiceId: string, paymentData: any) => Promise<any>;
  
  // Analytics
  getDashboardStats: () => Promise<any>;
  
  // User management (admin)
  getUsers: (params?: any) => Promise<any[]>;
  updateUserStatus: (userId: string, status: string) => Promise<any>;
  
  // Hospital data
  getHospitals: () => Promise<any[]>;
  
  // Audit logs (admin)
  getAuditLogs: (params?: any) => Promise<any[]>;
}

const INITIAL_NOTIFICATIONS = [
  {
    id: '1',
    type: 'appointment',
    title: 'Welcome to CareBridge',
    message: 'Your medical management system is ready to use',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    read: false,
    priority: 'medium'
  },
  {
    id: '2',
    type: 'system',
    title: 'Demo Mode Active',
    message: 'You are viewing sample data. Connect to backend for full functionality.',
    timestamp: new Date(Date.now() - 60 * 60 * 1000),
    read: false,
    priority: 'low'
  }
];

export function useAppData(): UseAppDataReturn {
  const [patients, setPatients] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>(INITIAL_NOTIFICATIONS);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  
  // Subscriptions reference
  const subscriptionsRef = useRef<any[]>([]);

  // Error handler with offline mode detection
  const handleError = useCallback((error: any, operation: string, showToast: boolean = true) => {
    console.error(`Error in ${operation}:`, error);
    
    const errorMessage = error.message || error.toString() || '';
    
    const isAuthError = errorMessage.includes('token') || 
                       errorMessage.includes('auth') ||
                       errorMessage.includes('unauthorized') ||
                       errorMessage.includes('Invalid or expired');
    
    const isNetworkError = errorMessage.includes('offline mode') || 
                          errorMessage.includes('not available') ||
                          errorMessage.includes('Timeout') ||
                          errorMessage.includes('Failed to fetch') ||
                          errorMessage.includes('NetworkError') ||
                          errorMessage.includes('timeout') ||
                          errorMessage.includes('TypeError: Failed to fetch');
    
    if (isAuthError || isNetworkError) {
      setIsOfflineMode(true);
      // Only show toast for first time going offline, not for each request
      if (showToast && !isAuthError && !isOfflineMode) { 
        console.log(`📱 ${operation} not available - running in demo mode`);
      }
    } else {
      const message = errorMessage || `Failed to ${operation}`;
      setError(message);
      if (showToast) {
        toast.error(message);
      }
    }
    
    return null;
  }, [isOfflineMode]);

  // Check if we're in offline mode
  useEffect(() => {
    setIsOfflineMode(db.isOffline());
  }, []);

  // Load initial data with offline handling
  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('📊 Loading initial patient data...');
      
      // Try to load patients
      try {
        const patientsResponse = await db.patient.getPatients({ limit: 100 });
        setPatients(patientsResponse.patients || []);
        console.log('✅ Patients loaded successfully:', patientsResponse.patients?.length || 0);
      } catch (patientsError: any) {
        // Only log non-expected database errors (not table missing errors)
        if (!patientsError.message?.includes('Could not find the table') && 
            !patientsError.message?.includes('PGRST205') &&
            !patientsError.message?.includes('offline mode')) {
          console.warn('⚠️ Database error:', patientsError.message);
        }
        
        // Check if it's a missing table error
        if (patientsError.message?.includes('Could not find the table') || 
            patientsError.message?.includes('table "public.patients"') ||
            patientsError.message?.includes('PGRST205')) {
          console.log('🔄 Database tables not available, using sample data for demonstration');
          
          // Use sample patients data as fallback
          const samplePatients = [
            {
              id: 'P001',
              firstName: 'John',
              lastName: 'Smith',
              email: 'john.smith@example.com',
              phone: '(555) 123-4567',
              dateOfBirth: '1980-05-15',
              gender: 'male',
              address: '123 Main St, Anytown, ST 12345',
              emergencyContact: 'Jane Smith - (555) 987-6543',
              status: 'active',
              admissionDate: '2024-01-25T09:00:00Z',
              roomNumber: '301A',
              condition: 'Stable',
              createdAt: '2024-01-20T08:00:00Z'
            },
            {
              id: 'P002',
              firstName: 'Maria',
              lastName: 'Garcia',
              email: 'maria.garcia@example.com',
              phone: '(555) 234-5678',
              dateOfBirth: '1975-09-22',
              gender: 'female',
              address: '456 Oak Ave, Somewhere, ST 67890',
              emergencyContact: 'Carlos Garcia - (555) 876-5432',
              status: 'active',
              admissionDate: '2024-01-24T14:30:00Z',
              roomNumber: '302B',
              condition: 'Stable',
              createdAt: '2024-01-22T10:30:00Z'
            },
            {
              id: 'P003',
              firstName: 'David',
              lastName: 'Wilson',
              email: 'david.wilson@example.com',
              phone: '(555) 345-6789',
              dateOfBirth: '1990-12-08',
              gender: 'male',
              address: '789 Pine St, Elsewhere, ST 11111',
              emergencyContact: 'Sarah Wilson - (555) 765-4321',
              status: 'active',
              admissionDate: '2024-01-26T07:15:00Z',
              roomNumber: '303A',
              condition: 'Good',
              createdAt: '2024-01-25T16:45:00Z'
            }
          ];
          
          setPatients(samplePatients);
          setIsOfflineMode(true);
          
          // Add notification about demo mode
          setNotifications(prev => [
            {
              id: 'demo-mode-active',
              type: 'system',
              title: 'Demo Mode Active',
              message: 'Using sample data for demonstration purposes.',
              timestamp: new Date(),
              read: false,
              priority: 'low'
            },
            ...prev.filter(n => n.id !== 'demo-mode-active')
          ]);
        } else {
          // Other error, set empty patients but mark as offline
          setPatients([]);
          setIsOfflineMode(true);
        }
      }
      
      // Update offline mode status
      if (db.isOffline() || isOfflineMode) {
        console.log('📱 Running in demo/offline mode');
        
        // Add offline mode notification if not already added
        setNotifications(prev => [
          {
            id: 'offline-mode',
            type: 'system',
            title: 'Demo Mode Active',
            message: 'Viewing sample data. Backend connection required for full functionality.',
            timestamp: new Date(),
            read: false,
            priority: 'low'
          },
          ...prev.filter(n => n.id !== 'offline-mode')
        ]);
      } else {
        console.log('🌐 Connected to backend successfully');
      }
      
    } catch (error) {
      console.error('❌ Critical error loading initial data:', error);
      handleError(error, 'load initial data', false);
      
      // Ensure we have some data even in worst case
      if (patients.length === 0) {
        setPatients([]);
        setIsOfflineMode(true);
      }
    } finally {
      setLoading(false);
    }
  }, [handleError, isOfflineMode, patients.length]);

  // Initialize real-time subscriptions with offline handling
  const initializeSubscriptions = useCallback(() => {
    // Don't initialize subscriptions in offline mode
    if (db.isOffline()) {
      console.log('📱 Skipping real-time subscriptions in demo mode');
      return;
    }
    
    try {
      console.log('🔄 Initializing real-time subscriptions...');
      
      // Patient changes subscription
      const patientsSubscription = db.subscriptions.onPatientChanges((payload) => {
        console.log('Patient change detected:', payload);
        
        if (payload.eventType === 'INSERT') {
          setPatients(prev => [payload.new, ...prev]);
          toast.success('New patient added');
        } else if (payload.eventType === 'UPDATE') {
          setPatients(prev => prev.map(patient => 
            patient.id === payload.new.id ? { ...patient, ...payload.new } : patient
          ));
          // Update selected patient if it matches, but use a callback to avoid dependency
          setSelectedPatient(prev => 
            prev?.id === payload.new.id ? { ...prev, ...payload.new } : prev
          );
        } else if (payload.eventType === 'DELETE') {
          setPatients(prev => prev.filter(patient => patient.id !== payload.old.id));
          // Clear selected patient if it was deleted, but use a callback to avoid dependency
          setSelectedPatient(prev => 
            prev?.id === payload.old.id ? null : prev
          );
        }
      });

      // Appointments subscription
      const appointmentsSubscription = db.subscriptions.onAppointmentChanges((payload) => {
        console.log('Appointment change detected:', payload);
        
        // Add notification for new appointments
        if (payload.eventType === 'INSERT') {
          setNotifications(prev => [{
            id: `appointment-${payload.new.id}`,
            type: 'appointment',
            title: 'New Appointment Scheduled',
            message: `Appointment scheduled for ${payload.new.appointment_date}`,
            timestamp: new Date(),
            read: false,
            priority: 'medium'
          }, ...prev]);
        }
      });

      // Lab orders subscription
      const labOrdersSubscription = db.subscriptions.onLabOrderChanges((payload) => {
        console.log('Lab order change detected:', payload);
        
        if (payload.eventType === 'UPDATE' && payload.new.status === 'completed') {
          setNotifications(prev => [{
            id: `lab-result-${payload.new.id}`,
            type: 'lab_result',
            title: 'Lab Results Available',
            message: `Lab results for order #${payload.new.order_number} are now available`,
            timestamp: new Date(),
            read: false,
            priority: 'high'
          }, ...prev]);
        }
      });

      // Vitals subscription
      const vitalsSubscription = db.subscriptions.onVitalsChanges((payload) => {
        console.log('Vitals change detected:', payload);
        
        if (payload.eventType === 'INSERT' && payload.new.status === 'critical') {
          setNotifications(prev => [{
            id: `vitals-critical-${payload.new.id}`,
            type: 'vitals',
            title: 'Critical Vital Signs',
            message: `Critical vital signs recorded for patient`,
            timestamp: new Date(),
            read: false,
            priority: 'critical'
          }, ...prev]);
        }
      });

      // Store subscriptions for cleanup
      subscriptionsRef.current = [
        patientsSubscription,
        appointmentsSubscription,
        labOrdersSubscription,
        vitalsSubscription
      ];

      console.log('✅ Real-time subscriptions initialized');
    } catch (error) {
      console.warn('⚠️ Failed to initialize subscriptions:', error);
      // Not critical - app can work without real-time updates
    }
  }, []); // Remove selectedPatient dependency to prevent infinite re-renders

  // Cleanup subscriptions
  const cleanupSubscriptions = useCallback(() => {
    subscriptionsRef.current.forEach(subscription => {
      if (subscription) {
        db.subscriptions.unsubscribe(subscription);
      }
    });
    subscriptionsRef.current = [];
  }, []);

  // Patient operations with offline handling
  const createPatient = useCallback(async (patientData: any) => {
    if (db.isOffline()) {
      toast.warning('Patient creation not available in demo mode');
      return null;
    }
    
    try {
      setLoading(true);
      const response = await db.patient.createPatient(patientData);
      setPatients(prev => [response.patient, ...prev]);
      toast.success('Patient created successfully');
      return response.patient;
    } catch (error) {
      return handleError(error, 'create patient');
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  const updatePatient = useCallback(async (patientId: string, updates: any) => {
    if (db.isOffline()) {
      toast.warning('Patient updates not available in demo mode');
      return null;
    }
    
    try {
      setLoading(true);
      const response = await db.patient.updatePatient(patientId, updates);
      setPatients(prev => prev.map(patient => 
        patient.id === patientId ? { ...patient, ...response.patient } : patient
      ));
      // Update selected patient if it matches, using callback to avoid dependency
      setSelectedPatient(prev => 
        prev?.id === patientId ? { ...prev, ...response.patient } : prev
      );
      toast.success('Patient updated successfully');
      return response.patient;
    } catch (error) {
      return handleError(error, 'update patient');
    } finally {
      setLoading(false);
    }
  }, [handleError]); // Remove selectedPatient dependency to prevent infinite re-renders

  // All other operations with offline-aware error handling
  const createOfflineAwareOperation = useCallback((apiCall: () => Promise<any>, operation: string) => {
    return async (...args: any[]) => {
      try {
        return await apiCall();
      } catch (error) {
        return handleError(error, operation);
      }
    };
  }, [handleError]);

  // Simplified operations for demo mode
  const getAppointments = useCallback(async (params = {}) => {
    try {
      const response = await db.appointment.getAppointments(params);
      return response.appointments || [];
    } catch (error) {
      handleError(error, 'fetch appointments', false);
      return [];
    }
  }, [handleError]);

  const createAppointment = useCallback(async (appointmentData: any) => {
    try {
      const response = await db.appointment.createAppointment(appointmentData);
      toast.success('Appointment created successfully');
      return response.appointment;
    } catch (error) {
      return handleError(error, 'create appointment');
    }
  }, [handleError]);

  const updateAppointment = useCallback(async (appointmentId: string, updates: any) => {
    try {
      const response = await db.appointment.updateAppointment(appointmentId, updates);
      toast.success('Appointment updated successfully');
      return response.appointment;
    } catch (error) {
      return handleError(error, 'update appointment');
    }
  }, [handleError]);

  // Create simplified versions for other operations
  const recordVitals = createOfflineAwareOperation(() => Promise.resolve(null), 'record vitals');
  const getLabOrders = useCallback(async () => { 
    try {
      const response = await db.lab.getLabOrders();
      return response || [];
    } catch (error) {
      handleError(error, 'fetch lab orders', false);
      return [];
    }
  }, [handleError]);
  
  const createLabOrder = createOfflineAwareOperation(() => Promise.resolve(null), 'create lab order');
  const updateLabOrderStatus = createOfflineAwareOperation(() => Promise.resolve(null), 'update lab order status');
  const updateLabTestResults = createOfflineAwareOperation(() => Promise.resolve(null), 'update lab test results');
  
  const getPrescriptions = useCallback(async () => {
    try {
      const response = await db.prescription.getPrescriptions();
      return response || [];
    } catch (error) {
      handleError(error, 'fetch prescriptions', false);
      return [];
    }
  }, [handleError]);
  
  const createPrescription = createOfflineAwareOperation(() => Promise.resolve(null), 'create prescription');
  const updatePrescription = createOfflineAwareOperation(() => Promise.resolve(null), 'update prescription');
  
  const getInvoices = useCallback(async () => {
    try {
      const response = await db.billing.getInvoices();
      return response || [];
    } catch (error) {
      handleError(error, 'fetch invoices', false);
      return [];
    }
  }, [handleError]);
  
  const createInvoice = createOfflineAwareOperation(() => Promise.resolve(null), 'create invoice');
  const recordPayment = createOfflineAwareOperation(() => Promise.resolve(null), 'record payment');

  // Analytics with demo data
  const getDashboardStats = useCallback(async () => {
    try {
      const response = await db.analytics.getDashboardStats();
      return response.stats || {
        totalPatients: patients.length,
        todaysAppointments: 0,
        pendingLabOrders: 0,
        activePrescriptions: 0
      };
    } catch (error) {
      handleError(error, 'fetch dashboard statistics', false);
      return {
        totalPatients: patients.length,
        todaysAppointments: 0,
        pendingLabOrders: 0,
        activePrescriptions: 0
      };
    }
  }, [handleError, patients.length]);

  // User management and other admin functions
  const getUsers = createOfflineAwareOperation(() => Promise.resolve([]), 'fetch users');
  const updateUserStatus = createOfflineAwareOperation(() => Promise.resolve(null), 'update user status');
  
  const getHospitals = useCallback(async () => {
    try {
      const response = await db.hospital.getHospitals();
      return response.hospitals || [];
    } catch (error) {
      handleError(error, 'fetch hospitals', false);
      return [{ id: '1', name: 'Demo Hospital', address: 'Demo Address', is_active: true }];
    }
  }, [handleError]);
  
  const getAuditLogs = createOfflineAwareOperation(() => Promise.resolve([]), 'fetch audit logs');

  // Notification management
  const markNotificationAsRead = useCallback((notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
    toast.success('All notifications cleared');
  }, []);

  // Reset data
  const resetData = useCallback(() => {
    setPatients([]);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSelectedPatient(null);
    setLoading(false);
    setError(null);
    setIsOfflineMode(false);
    cleanupSubscriptions();
  }, [cleanupSubscriptions]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupSubscriptions();
    };
  }, [cleanupSubscriptions]);

  return {
    patients,
    notifications,
    selectedPatient,
    loading,
    error,
    isOfflineMode,
    setSelectedPatient,
    loadInitialData,
    initializeSubscriptions,
    markNotificationAsRead,
    clearAllNotifications,
    resetData,
    
    // Patient operations
    createPatient,
    updatePatient,
    
    // Appointment operations
    getAppointments,
    createAppointment,
    updateAppointment,
    
    // Vitals operations
    recordVitals,
    
    // Lab operations
    getLabOrders,
    createLabOrder,
    updateLabOrderStatus,
    updateLabTestResults,
    
    // Prescription operations
    getPrescriptions,
    createPrescription,
    updatePrescription,
    
    // Billing operations
    getInvoices,
    createInvoice,
    recordPayment,
    
    // Analytics
    getDashboardStats,
    
    // User management
    getUsers,
    updateUserStatus,
    
    // Hospital data
    getHospitals,
    
    // Audit logs
    getAuditLogs
  };
}