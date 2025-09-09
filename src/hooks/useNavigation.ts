import { useState, useCallback } from 'react';
import { 
  Home, Users, Calendar, Stethoscope, TestTube, Pill, BarChart, Shield, Activity, Heart, 
  CalendarDays, CheckCircle, CreditCard, Clipboard, Package, AlertTriangle, FileText, 
  Clock, FlaskConical, Search, Database, Key, Download, Settings
} from 'lucide-react';

// Define navigation items directly in this file to avoid import issues
const NAVIGATION_ITEMS = {
  common: [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ],
  doctor: [
    { id: 'encounters', label: 'Encounters', icon: Stethoscope },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
    { id: 'lab-results', label: 'Lab Results', icon: TestTube },
    { id: 'reports', label: 'Reports', icon: BarChart },
  ],
  admin: [
    { id: 'users', label: 'User Management', icon: Shield },
    { id: 'system', label: 'System Health', icon: Activity },
    { id: 'system-testing', label: 'System Testing', icon: TestTube },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'reports', label: 'Reports', icon: BarChart },
  ],
  nurse: [
    { id: 'vitals', label: 'Vitals', icon: Heart },
    { id: 'medications', label: 'Medications', icon: Pill },
    { id: 'care-plans', label: 'Care Plans', icon: FileText },
    { id: 'rounds', label: 'Rounds', icon: Clock },
  ],
  receptionist: [
    { id: 'appointments', label: 'Appointments', icon: CalendarDays },
    { id: 'check-in', label: 'Check-in', icon: CheckCircle },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'insurance', label: 'Insurance', icon: Shield },
  ],
  lab: [
    { id: 'lab-module', label: 'Lab Management', icon: FlaskConical },
    { id: 'lab-queue', label: 'Lab Queue', icon: TestTube },
    { id: 'results', label: 'Results', icon: Clipboard },
    { id: 'quality-control', label: 'Quality Control', icon: Shield },
    { id: 'equipment', label: 'Equipment', icon: Activity },
  ],
  pharmacy: [
    { id: 'pharmacy-complete', label: 'Pharmacy Management', icon: Pill },
    { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'dispensing', label: 'Dispensing', icon: CheckCircle },
    { id: 'interactions', label: 'Drug Interactions', icon: AlertTriangle },
  ]
};

export function useNavigation() {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [previousView, setPreviousView] = useState<string>('dashboard');

  const navigateToView = useCallback((viewId: string, data?: any) => {
    setPreviousView(currentView);
    setCurrentView(viewId);
    return { viewId, data };
  }, [currentView]);

  const navigateBack = useCallback((targetView: string = 'dashboard') => {
    setPreviousView(currentView);
    setCurrentView(targetView);
  }, [currentView]);

  const getNavigationItems = useCallback((role: string) => {
    const commonItems = NAVIGATION_ITEMS.common || [];
    const roleSpecificItems = NAVIGATION_ITEMS[role as keyof typeof NAVIGATION_ITEMS] || [];
    
    return [...commonItems, ...roleSpecificItems];
  }, []);

  const resetNavigation = useCallback(() => {
    setCurrentView('dashboard');
    setPreviousView('dashboard');
  }, []);

  return {
    currentView,
    previousView,
    navigateToView,
    navigateBack,
    getNavigationItems,
    resetNavigation
  };
}