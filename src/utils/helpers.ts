import { VITAL_TYPES } from '../constants';
import type { Patient, VitalSign, Appointment } from '../types';

// Status color mapping with fallbacks
const STATUS_COLOR_MAP: Record<string, string> = {
  // Active states
  'active': 'status-completed',
  'completed': 'status-completed',
  'approved': 'status-completed',
  'paid': 'status-completed',
  'administered': 'status-completed',
  'normal': 'status-completed',
  
  // Pending states  
  'pending': 'status-routine',
  'scheduled': 'status-routine',
  'draft': 'bg-gray-50 text-gray-800 border-gray-200',
  
  // Warning states
  'urgent': 'status-urgent',
  'high': 'status-urgent',
  'in-progress': 'status-urgent',
  'refused': 'status-urgent',
  'abnormal': 'status-urgent',
  'unpaid': 'status-urgent',
  'overdue': 'status-urgent',
  
  // Critical states
  'critical': 'status-critical',
  'emergency': 'status-critical',
  'suspended': 'status-critical',
  'cancelled': 'status-critical',
  'rejected': 'status-critical',
  'no-show': 'status-critical',
  'missed': 'status-critical',
  
  // Special states
  'confirmed': 'bg-blue-50 text-blue-800 border-blue-200',
  'checked-in': 'bg-green-50 text-green-800 border-green-200',
  'sent': 'bg-blue-50 text-blue-800 border-blue-200',
  'partial': 'bg-orange-50 text-orange-800 border-orange-200',
  
  // Inactive states
  'inactive': 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600',
  'disabled': 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600',
  'discharged': 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600',
};

export const getStatusColor = (status: string | undefined | null): string => {
  if (!status || typeof status !== 'string') {
    return 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600';
  }
  
  try {
    const normalizedStatus = status.toLowerCase().replace(/[_\s]/g, '-');
    
    // Try exact match first
    if (STATUS_COLOR_MAP[normalizedStatus]) {
      return STATUS_COLOR_MAP[normalizedStatus];
    }
    
    // Try original status
    if (STATUS_COLOR_MAP[status.toLowerCase()]) {
      return STATUS_COLOR_MAP[status.toLowerCase()];
    }
    
    // Default fallback
    return 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600';
  } catch (error) {
    console.error('Error getting status color for:', status, error);
    return 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600';
  }
};

export const getVitalUnit = (type: string): string => {
  const vital = VITAL_TYPES.find(v => v.id === type);
  return vital?.unit || '';
};

export const formatPatientName = (patient: Patient): string => {
  if (!patient || typeof patient !== 'object') {
    return 'Unknown Patient';
  }
  const firstName = patient.first_name || patient.firstName || '';
  const lastName = patient.last_name || patient.lastName || '';
  return `${firstName} ${lastName}`.trim() || 'Unknown Patient';
};

export const calculateAge = (dateOfBirth: string): number => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const formatTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const isOverdue = (dueTime: string): boolean => {
  return new Date(dueTime) < new Date();
};

export const getTimeUntilDue = (dueTime: string): string => {
  const now = new Date();
  const due = new Date(dueTime);
  const diffMs = due.getTime() - now.getTime();
  
  if (diffMs < 0) return 'Overdue';
  
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  if (diffHours > 0) {
    return `${diffHours}h ${diffMinutes}m`;
  }
  return `${diffMinutes}m`;
};

export const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case 'critical': return 'status-critical';
    case 'high': case 'urgent': return 'status-urgent';
    case 'medium': case 'routine': return 'status-routine';
    case 'low': return 'status-completed';
    default: return 'bg-gray-100 text-gray-600';
  }
};

export const getInitials = (firstName: string, lastName: string): string => {
  return `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase();
};

export const searchPatients = (patients: Patient[], query: string): Patient[] => {
  if (!query.trim() || !Array.isArray(patients)) return patients;
  
  const lowercaseQuery = query.toLowerCase();
  return patients.filter(patient => {
    if (!patient || typeof patient !== 'object') return false;
    
    const firstName = patient.first_name || patient.firstName || '';
    const lastName = patient.last_name || patient.lastName || '';
    const mrn = patient.mrn || patient.medical_record_number || '';
    const phone = patient.phone || '';
    const email = patient.email || '';
    
    return firstName.toLowerCase().includes(lowercaseQuery) ||
           lastName.toLowerCase().includes(lowercaseQuery) ||
           mrn.toLowerCase().includes(lowercaseQuery) ||
           phone.includes(query) ||
           email.toLowerCase().includes(lowercaseQuery);
  });
};

export const filterAppointmentsByStatus = (appointments: Appointment[], status: string): Appointment[] => {
  if (status === 'all' || !Array.isArray(appointments)) return appointments;
  return appointments.filter(apt => apt && apt.status === status);
};

export const sortAppointmentsByTime = (appointments: Appointment[]): Appointment[] => {
  if (!Array.isArray(appointments)) return [];
  
  return [...appointments].sort((a, b) => {
    if (!a || !b) return 0;
    
    const dateA = a.appointment_date || a.date || '';
    const timeA = a.appointment_time || a.startTime || '00:00';
    const dateB = b.appointment_date || b.date || '';
    const timeB = b.appointment_time || b.startTime || '00:00';
    
    const datetimeA = new Date(`${dateA}T${timeA}`);
    const datetimeB = new Date(`${dateB}T${timeB}`);
    
    return datetimeA.getTime() - datetimeB.getTime();
  });
};

export const generateMRN = (): string => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `MRN${timestamp}${random}`;
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\(\d{3}\)\s\d{3}-\d{4}$/;
  return phoneRegex.test(phone);
};

export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export const generateId = (prefix: string = ''): string => {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).substr(2)}`;
};

export const exportToCSV = (data: any[], filename: string): void => {
  if (!data.length) return;
  
  const headers = Object.keys(data[0]);
  const headerRow = headers.join(',');
  const dataRows = data.map(row => 
    headers.map(header => `"${row[header] || ''}"`).join(',')
  );
  const csvContent = [headerRow, ...dataRows].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const safeGet = (obj: any, path: string, defaultValue: any = undefined): any => {
  try {
    return path.split('.').reduce((current, key) => current?.[key], obj) ?? defaultValue;
  } catch (error) {
    console.warn('Safe get error:', error, 'path:', path, 'obj:', obj);
    return defaultValue;
  }
};

export function safeExecute<T>(fn: () => T, defaultValue: T, errorMessage?: string): T {
  try {
    return fn();
  } catch (error) {
    if (errorMessage) {
      console.warn(errorMessage, error);
    }
    return defaultValue;
  }
}