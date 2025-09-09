export interface UserProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  name?: string; // Full name for legacy support
  phone?: string;
  avatar_url?: string;
  hospital?: {
    id: string;
    name: string;
    address: string;
  };
  role: {
    id: string;
    name: string;
    description: string;
    permissions?: any;
  };
  department?: string;
  license_number?: string;
  specialization?: string;
  status: string;
  preferences: any;
  last_login?: string;
}

export interface Patient {
  id: string;
  mrn?: string;
  medical_record_number?: string;
  first_name: string;
  last_name: string;
  firstName?: string; // Legacy support
  lastName?: string; // Legacy support
  date_of_birth: string;
  dateOfBirth?: string; // Legacy support
  gender: string;
  phone?: string;
  email?: string;
  address?: string;
  emergency_contact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  emergencyContact?: { // Legacy support
    name: string;
    phone: string;
    relationship: string;
  };
  insurance?: {
    provider: string;
    policyNumber: string;
    groupNumber: string;
  };
  allergies?: string[];
  conditions?: string[];
  medications?: string[];
  last_visit?: string;
  lastVisit?: string; // Legacy support
  next_appointment?: string;
  nextAppointment?: string; // Legacy support
  status: 'active' | 'inactive' | 'critical' | 'discharged';
  avatar?: string;
  vitals?: {
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
    weight?: number;
    height?: number;
    lastUpdated?: string;
  };
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  timestamp: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  actionUrl?: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  patientId?: string; // Legacy support
  patient_name: string;
  patientName?: string; // Legacy support
  patient_phone: string;
  patientPhone?: string; // Legacy support
  patient_email?: string;
  patientEmail?: string; // Legacy support
  provider: string;
  type: string;
  appointment_date: string;
  date?: string; // Legacy support
  appointment_time: string;
  startTime?: string; // Legacy support
  end_time?: string;
  endTime?: string; // Legacy support
  duration: number;
  status: 'scheduled' | 'confirmed' | 'checked-in' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  reason: string;
  notes?: string;
  insurance_verified?: boolean;
  insuranceVerified?: boolean; // Legacy support
  copay?: number;
  reminder: boolean;
  location?: string;
}

export interface VitalSign {
  id: string;
  patientId: string;
  patientName: string;
  type: 'blood_pressure' | 'heart_rate' | 'temperature' | 'weight' | 'height' | 'oxygen_saturation';
  value: string | number;
  unit: string;
  recordedAt: string;
  recordedBy: string;
  status: 'normal' | 'abnormal' | 'critical';
  notes?: string;
}

export interface MedicationAdministration {
  id: string;
  patientId: string;
  patientName: string;
  medication: string;
  dosage: string;
  route: string;
  scheduledTime: string;
  administeredTime?: string;
  status: 'pending' | 'administered' | 'missed' | 'refused';
  administeredBy?: string;
  notes?: string;
}

export interface CareTask {
  id: string;
  patientId: string;
  patientName: string;
  task: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  dueTime: string;
  estimatedDuration: number;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  assignedTo: string;
  notes?: string;
}

export interface LabOrder {
  id: string;
  orderNumber: string;
  patientId: string;
  patientName: string;
  patientMRN: string;
  orderedBy: string;
  orderDate: string;
  priority: 'routine' | 'urgent' | 'stat' | 'critical';
  status: 'pending' | 'collected' | 'processing' | 'completed' | 'resulted' | 'cancelled';
  tests: LabTest[];
  collectionDate?: string;
  collectedBy?: string;
  processingStarted?: string;
  completedDate?: string;
  notes?: string;
}

export interface LabTest {
  id: string;
  code: string;
  name: string;
  category: string;
  status: 'pending' | 'in_progress' | 'completed' | 'reviewed' | 'cancelled';
  result?: any;
  referenceRange?: string;
  units?: string;
  abnormalFlag?: 'normal' | 'high' | 'low' | 'critical_high' | 'critical_low' | 'abnormal';
  technician?: string;
  reviewedBy?: string;
  completedAt?: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  medication: string;
  strength: string;
  dosage: string;
  route: string;
  frequency: string;
  duration: string;
  quantity: number;
  refills: number;
  prescribedBy: string;
  prescribedDate: string;
  status: 'active' | 'completed' | 'cancelled' | 'discontinued';
  pharmacyInstructions?: string;
  patientInstructions?: string;
  interactions?: string[];
  allergies?: string[];
}

export interface DashboardProps {
  user: UserProfile;
  patients: Patient[];
  selectedPatient: Patient | null;
  onNavigate: (view: string, data?: any) => void;
  onBack: (targetView?: string) => void;
  onPatientSelect: (patient: Patient | null) => void;
  systemStatus?: any;
}