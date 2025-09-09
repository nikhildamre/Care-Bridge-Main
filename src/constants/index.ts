import {
  Home,
  Users,
  Calendar,
  FileText,
  TestTube,
  Pill,
  BarChart,
  Shield,
  Stethoscope,
  Activity,
  Clock,
  Heart,
  CalendarDays,
  CheckCircle,
  CreditCard,
  Clipboard,
  Package,
  AlertTriangle,
} from "lucide-react";

// Re-export demo credentials and sample data
export { 
  DEMO_CREDENTIALS, 
  SAMPLE_DEMO_USERS, 
  DEMO_CREDENTIALS_TEXT,
  DEMO_INSTRUCTIONS,
  SAMPLE_PATIENTS,
  SAMPLE_LAB_TESTS,
  SAMPLE_MEDICATIONS,
  SAMPLE_INVOICE_SERVICES,
  SAMPLE_NOTIFICATIONS
} from './sampleData';

export const NAVIGATION_ITEMS = {
  common: [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "patients", label: "Patients", icon: Users },
    { id: "calendar", label: "Calendar", icon: Calendar },
  ],
  doctor: [
    {
      id: "encounters",
      label: "Encounters",
      icon: Stethoscope,
    },
    { id: "prescriptions", label: "Prescriptions", icon: Pill },
    { id: "lab-results", label: "Lab Results", icon: TestTube },
    { id: "reports", label: "Reports", icon: BarChart },
  ],
  admin: [
    { id: "users", label: "User Management", icon: Shield },
    { id: "system", label: "System Health", icon: Activity },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "reports", label: "Reports", icon: BarChart },
  ],
  nurse: [
    { id: "vitals", label: "Vitals", icon: Heart },
    { id: "medications", label: "Medications", icon: Pill },
    { id: "care-plans", label: "Care Plans", icon: FileText },
    { id: "rounds", label: "Rounds", icon: Clock },
  ],
  receptionist: [
    {
      id: "appointments",
      label: "Appointments",
      icon: CalendarDays,
    },
    { id: "check-in", label: "Check-in", icon: CheckCircle },
    { id: "billing", label: "Billing", icon: CreditCard },
    { id: "insurance", label: "Insurance", icon: Shield },
  ],
  lab: [
    { id: "lab-queue", label: "Lab Queue", icon: TestTube },
    { id: "results", label: "Results", icon: Clipboard },
    {
      id: "quality-control",
      label: "Quality Control",
      icon: Shield,
    },
    { id: "equipment", label: "Equipment", icon: Activity },
  ],
  pharmacy: [
    { id: "prescriptions", label: "Prescriptions", icon: Pill },
    { id: "inventory", label: "Inventory", icon: Package },
    {
      id: "dispensing",
      label: "Dispensing",
      icon: CheckCircle,
    },
    {
      id: "interactions",
      label: "Drug Interactions",
      icon: AlertTriangle,
    },
  ],
};

export const USER_ROLES = [
  {
    id: "doctor",
    name: "Doctor",
    description: "Physician, Specialist, or Consultant",
    requiresLicense: true,
    requiresApproval: true,
  },
  {
    id: "nurse",
    name: "Nurse",
    description: "Registered Nurse, LPN, or Nurse Practitioner",
    requiresLicense: true,
    requiresApproval: true,
  },
  {
    id: "receptionist",
    name: "Receptionist",
    description: "Front desk, scheduling, patient check-in",
    requiresLicense: false,
    requiresApproval: true,
  },
  {
    id: "lab",
    name: "Lab Technician",
    description: "Laboratory analyst, phlebotomist",
    requiresLicense: false,
    requiresApproval: true,
  },
  {
    id: "pharmacy",
    name: "Pharmacist",
    description: "Licensed pharmacist or pharmacy technician",
    requiresLicense: true,
    requiresApproval: true,
  },
  {
    id: "admin",
    name: "Administrator",
    description: "System admin, IT staff, management",
    requiresLicense: false,
    requiresApproval: true,
  },
];

export const MEDICAL_DEPARTMENTS = [
  "Emergency Medicine",
  "Internal Medicine",
  "Surgery",
  "Pediatrics",
  "Obstetrics & Gynecology",
  "Psychiatry",
  "Radiology",
  "Pathology",
  "Anesthesiology",
  "Cardiology",
  "Neurology",
  "Oncology",
  "Orthopedics",
  "Laboratory",
  "Pharmacy",
  "Administration",
  "Nursing",
  "Other",
];

export const APPOINTMENT_TYPES = [
  "Consultation",
  "Follow-up",
  "Annual Checkup",
  "Lab Results",
  "Emergency",
  "Procedure",
  "Surgery",
  "Therapy",
];

export const APPOINTMENT_DURATIONS = [
  { value: 15, label: "15 minutes" },
  { value: 30, label: "30 minutes" },
  { value: 45, label: "45 minutes" },
  { value: 60, label: "60 minutes" },
  { value: 90, label: "90 minutes" },
];

export const VITAL_TYPES = [
  {
    id: "blood_pressure",
    name: "Blood Pressure",
    unit: "mmHg",
  },
  { id: "heart_rate", name: "Heart Rate", unit: "bpm" },
  { id: "temperature", name: "Temperature", unit: "°F" },
  { id: "weight", name: "Weight", unit: "lbs" },
  { id: "height", name: "Height", unit: "in" },
  {
    id: "oxygen_saturation",
    name: "Oxygen Saturation",
    unit: "%",
  },
];

export const MEDICATION_ROUTES = [
  "Oral",
  "Topical",
  "Intravenous",
  "Intramuscular",
  "Subcutaneous",
  "Inhaled",
  "Nasal",
  "Rectal",
  "Sublingual",
  "Transdermal",
];

export const MEDICATION_FREQUENCIES = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "Four times daily",
  "Every 4 hours",
  "Every 6 hours",
  "Every 8 hours",
  "Every 12 hours",
  "As needed",
  "Before meals",
  "After meals",
  "At bedtime",
];

export const LAB_CATEGORIES = [
  "Hematology",
  "Chemistry",
  "Microbiology",
  "Immunology",
  "Pathology",
  "Cardiology",
  "Endocrinology",
  "Toxicology",
];

export const PRIORITY_LEVELS = [
  { id: "routine", name: "Routine", color: "blue" },
  { id: "urgent", name: "Urgent", color: "orange" },
  { id: "stat", name: "STAT", color: "red" },
  { id: "critical", name: "Critical", color: "red" },
];

export const STATUS_COLORS = {
  active: "status-completed",
  inactive: "bg-gray-100 text-gray-600 border-gray-200",
  critical: "status-critical",
  discharged: "bg-gray-100 text-gray-600 border-gray-200",
  scheduled: "status-routine",
  confirmed: "bg-blue-50 text-blue-800 border-blue-200",
  "checked-in": "bg-green-50 text-green-800 border-green-200",
  "in-progress": "status-urgent",
  completed: "status-completed",
  cancelled: "bg-gray-50 text-gray-800 border-gray-200",
  "no-show": "status-critical",
  pending: "status-routine",
  administered: "status-completed",
  missed: "status-critical",
  refused: "status-urgent",
  normal: "status-completed",
  abnormal: "status-urgent",
  overdue: "status-critical",
  
  // Billing-specific statuses
  draft: "bg-gray-50 text-gray-800 border-gray-200",
  sent: "bg-blue-50 text-blue-800 border-blue-200",
  paid: "status-completed",
  unpaid: "status-urgent",
  partial: "bg-orange-50 text-orange-800 border-orange-200",
};

export const MOCK_HOSPITALS = [
  {
    id: "1",
    name: "General Hospital",
    address: "123 Medical Center Dr, City, State 12345",
    isActive: true,
  },
  {
    id: "2",
    name: "City Medical Center",
    address: "456 Healthcare Ave, City, State 12345",
    isActive: true,
  },
  {
    id: "3",
    name: "Regional Health System",
    address: "789 Wellness Blvd, City, State 12345",
    isActive: true,
  },
  {
    id: "4",
    name: "University Medical Center",
    address: "321 Campus Dr, City, State 12345",
    isActive: true,
  },
];