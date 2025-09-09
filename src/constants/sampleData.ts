// Sample data constants for CareBridge EPR system
// Used for development, testing, and demo purposes

export const SAMPLE_PATIENTS = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    mrn: 'MRN001001',
    firstName: 'John',
    lastName: 'Doe',
    dateOfBirth: '1985-03-15',
    gender: 'Male',
    phone: '(555) 123-4567',
    email: 'john.doe@email.com',
    address: '123 Main St, Anytown, ST 12345',
    status: 'active'
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    mrn: 'MRN001002',
    firstName: 'Jane',
    lastName: 'Smith',
    dateOfBirth: '1990-07-22',
    gender: 'Female',
    phone: '(555) 234-5678',
    email: 'jane.smith@email.com',
    address: '456 Oak Ave, Anytown, ST 12345',
    status: 'active'
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    mrn: 'MRN001003',
    firstName: 'Robert',
    lastName: 'Johnson',
    dateOfBirth: '1978-11-30',
    gender: 'Male',
    phone: '(555) 345-6789',
    email: 'robert.johnson@email.com',
    address: '789 Pine St, Anytown, ST 12345',
    status: 'active'
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    mrn: 'MRN001004',
    firstName: 'Maria',
    lastName: 'Garcia',
    dateOfBirth: '1995-01-08',
    gender: 'Female',
    phone: '(555) 456-7890',
    email: 'maria.garcia@email.com',
    address: '321 Elm Rd, Anytown, ST 12345',
    status: 'active'
  },
  {
    id: '55555555-5555-5555-5555-555555555555',
    mrn: 'MRN001005',
    firstName: 'David',
    lastName: 'Wilson',
    dateOfBirth: '1982-09-12',
    gender: 'Male',
    phone: '(555) 567-8901',
    email: 'david.wilson@email.com',
    address: '654 Maple Dr, Anytown, ST 12345',
    status: 'active'
  }
];

export const SAMPLE_DEMO_USERS = {
  'admin@carebridge.com': {
    id: 'demo-admin-1',
    email: 'admin@carebridge.com',
    first_name: 'Admin',
    last_name: 'User',
    role: {
      id: 'admin',
      name: 'Administrator',
      description: 'System administrator with full access',
      permissions: { all: true }
    },
    hospital: {
      id: '1',
      name: 'General Hospital',
      address: '123 Medical Center Dr, City, State'
    },
    department: 'Administration',
    status: 'active',
    preferences: { theme: 'light', notifications: true }
  },
  'doctor@carebridge.com': {
    id: 'demo-doctor-1',
    email: 'doctor@carebridge.com',
    first_name: 'Dr. Sarah',
    last_name: 'Johnson',
    role: {
      id: 'doctor',
      name: 'Doctor',
      description: 'Licensed physician',
      permissions: { patients: true, prescriptions: true, lab_orders: true }
    },
    hospital: {
      id: '1',
      name: 'General Hospital',
      address: '123 Medical Center Dr, City, State'
    },
    department: 'Internal Medicine',
    license_number: 'MD123456',
    specialization: 'Internal Medicine',
    status: 'active',
    preferences: { theme: 'light', notifications: true }
  },
  'nurse@carebridge.com': {
    id: 'demo-nurse-1',
    email: 'nurse@carebridge.com',
    first_name: 'Mary',
    last_name: 'Wilson',
    role: {
      id: 'nurse',
      name: 'Nurse',
      description: 'Registered nurse',
      permissions: { patients: true, vitals: true, medications: true }
    },
    hospital: {
      id: '1',
      name: 'General Hospital',
      address: '123 Medical Center Dr, City, State'
    },
    department: 'Emergency',
    license_number: 'RN789012',
    status: 'active',
    preferences: { theme: 'light', notifications: true }
  },
  'receptionist@carebridge.com': {
    id: 'demo-receptionist-1',
    email: 'receptionist@carebridge.com',
    first_name: 'Lisa',
    last_name: 'Anderson',
    role: {
      id: 'receptionist',
      name: 'Receptionist',
      description: 'Front desk and patient services',
      permissions: { appointments: true, patients: true, billing: true }
    },
    hospital: {
      id: '1',
      name: 'General Hospital',
      address: '123 Medical Center Dr, City, State'
    },
    department: 'Patient Services',
    status: 'active',
    preferences: { theme: 'light', notifications: true }
  },
  'lab@carebridge.com': {
    id: 'demo-lab-1',
    email: 'lab@carebridge.com',
    first_name: 'James',
    last_name: 'Martinez',
    role: {
      id: 'lab',
      name: 'Lab Technician',
      description: 'Laboratory analyst and technician',
      permissions: { lab_orders: true, results: true }
    },
    hospital: {
      id: '1',
      name: 'General Hospital',
      address: '123 Medical Center Dr, City, State'
    },
    department: 'Laboratory',
    license_number: 'LT456789',
    status: 'active',
    preferences: { theme: 'light', notifications: true }
  },
  'pharmacy@carebridge.com': {
    id: 'demo-pharmacy-1',
    email: 'pharmacy@carebridge.com',
    first_name: 'Anna',
    last_name: 'Thompson',
    role: {
      id: 'pharmacy',
      name: 'Pharmacist',
      description: 'Licensed pharmacist',
      permissions: { prescriptions: true, medications: true, interactions: true }
    },
    hospital: {
      id: '1',
      name: 'General Hospital',
      address: '123 Medical Center Dr, City, State'
    },
    department: 'Pharmacy',
    license_number: 'RPH123789',
    status: 'active',
    preferences: { theme: 'light', notifications: true }
  }
};

export const SAMPLE_LAB_TESTS = [
  { code: 'CBC', name: 'Complete Blood Count', category: 'Hematology' },
  { code: 'BMP', name: 'Basic Metabolic Panel', category: 'Chemistry' },
  { code: 'HBA1C', name: 'Hemoglobin A1c', category: 'Chemistry' },
  { code: 'TSH', name: 'Thyroid Stimulating Hormone', category: 'Endocrinology' },
  { code: 'LIPID', name: 'Lipid Panel', category: 'Chemistry' },
  { code: 'PSA', name: 'Prostate Specific Antigen', category: 'Immunology' },
  { code: 'UA', name: 'Urinalysis', category: 'Pathology' },
  { code: 'CULTURE', name: 'Blood Culture', category: 'Microbiology' }
];

export const SAMPLE_MEDICATIONS = [
  {
    name: 'Lisinopril',
    strengths: ['5mg', '10mg', '20mg'],
    routes: ['Oral'],
    frequencies: ['Once daily', 'Twice daily']
  },
  {
    name: 'Metformin',
    strengths: ['500mg', '850mg', '1000mg'],
    routes: ['Oral'],
    frequencies: ['Once daily', 'Twice daily', 'Three times daily']
  },
  {
    name: 'Albuterol',
    strengths: ['90mcg'],
    routes: ['Inhaled'],
    frequencies: ['As needed', 'Every 4 hours', 'Every 6 hours']
  },
  {
    name: 'Ibuprofen',
    strengths: ['200mg', '400mg', '600mg', '800mg'],
    routes: ['Oral'],
    frequencies: ['As needed', 'Three times daily', 'Four times daily']
  },
  {
    name: 'Omeprazole',
    strengths: ['20mg', '40mg'],
    routes: ['Oral'],
    frequencies: ['Once daily', 'Twice daily']
  }
];

export const SAMPLE_INVOICE_SERVICES = [
  { code: 'OFFICE_VISIT_NEW', description: 'New Patient Office Visit', price: 250.00, category: 'Office Visit' },
  { code: 'OFFICE_VISIT_FOLLOWUP', description: 'Follow-up Office Visit', price: 150.00, category: 'Office Visit' },
  { code: 'ANNUAL_PHYSICAL', description: 'Annual Physical Examination', price: 300.00, category: 'Office Visit' },
  { code: 'LAB_CBC', description: 'Complete Blood Count', price: 45.00, category: 'Laboratory' },
  { code: 'LAB_BMP', description: 'Basic Metabolic Panel', price: 50.00, category: 'Laboratory' },
  { code: 'LAB_LIPID', description: 'Lipid Panel', price: 65.00, category: 'Laboratory' },
  { code: 'XRAY_CHEST', description: 'Chest X-Ray', price: 120.00, category: 'Radiology' },
  { code: 'EKG', description: 'Electrocardiogram', price: 85.00, category: 'Cardiology' }
];

export const SAMPLE_NOTIFICATIONS = [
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
    message: 'You are viewing sample data for demonstration purposes',
    timestamp: new Date(Date.now() - 60 * 60 * 1000),
    read: false,
    priority: 'low'
  },
  {
    id: '3',
    type: 'info',
    title: 'Getting Started',
    message: 'Explore the dashboard to see all available features',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: false,
    priority: 'low'
  }
];

// Demo credentials for easy access
export const DEMO_CREDENTIALS = {
  admin: { email: 'admin@carebridge.com', password: 'demo123' },
  doctor: { email: 'doctor@carebridge.com', password: 'demo123' },
  nurse: { email: 'nurse@carebridge.com', password: 'demo123' },
  receptionist: { email: 'receptionist@carebridge.com', password: 'demo123' },
  lab: { email: 'lab@carebridge.com', password: 'demo123' },
  pharmacy: { email: 'pharmacy@carebridge.com', password: 'demo123' }
};

// Quick access credentials text for display
export const DEMO_CREDENTIALS_TEXT = `
Demo Credentials:
• Admin: admin@carebridge.com / demo123
• Doctor: doctor@carebridge.com / demo123  
• Nurse: nurse@carebridge.com / demo123
• Receptionist: receptionist@carebridge.com / demo123
• Lab Tech: lab@carebridge.com / demo123
• Pharmacist: pharmacy@carebridge.com / demo123

Or use any email with password "demo123"
`;

export const DEMO_INSTRUCTIONS = {
  login: "Use any of the demo credentials above or enter any email with password 'demo123'",
  features: "All features are available with sample data in demo mode",
  limitations: "Data changes are not persisted and some backend features are simulated"
};