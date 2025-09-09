import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { ArrowLeft } from 'lucide-react';
import { DoctorDashboard } from '../DoctorDashboard';
import { AdminDashboard } from '../AdminDashboard';
import { NurseDashboard } from '../NurseDashboard';
import { NurseDashboardComplete } from '../NurseDashboardComplete';
import { ReceptionistDashboard } from '../ReceptionistDashboard';
import { LabDashboard } from '../LabDashboard';
import { PharmacyDashboard } from '../PharmacyDashboard';
import { PatientManagement } from '../PatientManagement';
import { AppointmentScheduling } from '../AppointmentScheduling';
import { LabResults } from '../LabResults';
import { BillingSystem } from '../BillingSystem';
import { InsuranceManagement } from '../InsuranceManagement';
import { AppointmentManagement } from '../AppointmentManagement';
import { PatientCheckIn } from '../PatientCheckIn';
import { LabQueue } from '../LabQueue';
import { QualityControl } from '../QualityControl';
import { PharmacyInventory } from '../PharmacyInventory';
import { DrugInteractionsFixed as DrugInteractions } from '../DrugInteractionsFixed';
import { EquipmentManagement } from '../EquipmentManagement';
import { MedicationDispensing } from '../MedicationDispensing';
import { LabModule } from '../LabModule';
import { PharmacyModule } from '../PharmacyModule';
import { PharmacyModuleComplete } from '../PharmacyModuleComplete';
import { LabResults as LabResultsPage } from '../LabResults';
import { SettingsPage } from '../SettingsPage';
import { PrescriptionWriter } from '../PrescriptionWriter';
import { MedicalEncounter } from '../MedicalEncounter';
import { VitalsMonitoring } from '../VitalsMonitoring';
import { SystemTesting } from '../SystemTesting';
import { UserManagement } from '../UserManagement';
import { SystemHealth } from '../SystemHealth';
import { Reports } from '../Reports';
import { CalendarDemo } from '../CalendarDemo';
import { CalendarView } from '../CalendarView';
import { ContactsDirectory } from '../ContactsDirectory';
import { AuditLog } from '../AuditLog';
import { DataExportImport } from '../DataExportImport';
import { TwoFactorAuth } from '../TwoFactorAuth';
import { AdvancedSearch } from '../AdvancedSearch';
import { SafeComponent } from '../SafeComponent';
import { UserProfile, Patient } from '../../types';
import { SystemHealthStatus } from '../../utils/systemHealth';
import { iconVariants } from '../../utils/animations';

interface ViewRouterProps {
  user: UserProfile;
  currentView: string;
  patients: Patient[];
  selectedPatient: Patient | null;
  onNavigate: (view: string, data?: any) => void;
  onBack: (targetView?: string) => void;
  onPatientSelect: (patient: Patient | null) => void;
  systemStatus?: SystemHealthStatus | null;
}

export function ViewRouter({
  user,
  currentView,
  patients,
  selectedPatient,
  onNavigate,
  onBack,
  onPatientSelect,
  systemStatus
}: ViewRouterProps) {
  // Safety check for currentView
  const safeCurrentView = typeof currentView === 'string' && currentView ? currentView : 'dashboard';
  
  const viewProps = {
    user,
    patients: Array.isArray(patients) ? patients : [],
    selectedPatient,
    onNavigate,
    onBack,
    onPatientSelect,
    systemStatus
  };

  const renderDashboard = () => {
    if (!user?.role?.id) {
      return <div className="p-6">Loading dashboard...</div>;
    }
    
    switch (user.role.id) {
      case 'doctor': return <DoctorDashboard {...viewProps} />;
      case 'admin': return <AdminDashboard {...viewProps} />;
      case 'nurse': return <NurseDashboardComplete {...viewProps} />;
      case 'receptionist': return <ReceptionistDashboard {...viewProps} />;
      case 'lab': return <LabDashboard {...viewProps} />;
      case 'pharmacy': return <PharmacyDashboard {...viewProps} />;
      default: return <div className="p-6">Dashboard for {user.role.name} loading...</div>;
    }
  };

  // Helper function to format view names
  const formatViewName = (viewName: string) => {
    if (!viewName || typeof viewName !== 'string') return 'Dashboard';
    return viewName.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // Helper component for coming soon views
  const ComingSoonView = ({ emoji = '🏗️', title = 'Feature Coming Soon' }: { emoji?: string; title?: string }) => (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <motion.div whileHover="hover" whileTap="tap" variants={iconVariants}>
          <Button variant="ghost" onClick={() => onBack()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </motion.div>
        <h1>{formatViewName(safeCurrentView)}</h1>
      </div>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="text-center py-12"
      >
        <div className="space-y-4">
          <div className="text-6xl">{emoji}</div>
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            The {formatViewName(safeCurrentView).toLowerCase()} module is currently under development. 
            This will provide comprehensive functionality for this area.
          </p>
          <Button onClick={() => onBack()} className="mt-4">
            Return to Dashboard
          </Button>
        </div>
      </motion.div>
    </div>
  );

  const renderView = () => {
    switch (safeCurrentView) {
      case 'dashboard': return renderDashboard();
      case 'patients': return <PatientManagement {...viewProps} />;
      case 'calendar': return <CalendarView {...viewProps} />;
      case 'calendar-scheduling': return <AppointmentScheduling {...viewProps} />;
      case 'contacts': return <ContactsDirectory {...viewProps} />;
      case 'lab-results': return <LabResults {...viewProps} />;
      case 'billing': return (
        <SafeComponent componentName="BillingSystem">
          <BillingSystem {...viewProps} />
        </SafeComponent>
      );
      case 'insurance': return (
        <SafeComponent componentName="InsuranceManagement">
          <InsuranceManagement {...viewProps} />
        </SafeComponent>
      );
      case 'appointments': return (
        <SafeComponent componentName="AppointmentManagement">
          <AppointmentManagement {...viewProps} />
        </SafeComponent>
      );
      case 'check-in': return (
        <SafeComponent componentName="PatientCheckIn">
          <PatientCheckIn {...viewProps} />
        </SafeComponent>
      );
      case 'lab-queue': return (
        <SafeComponent componentName="LabQueue">
          <LabQueue {...viewProps} />
        </SafeComponent>
      );
      case 'quality-control': return (
        <SafeComponent componentName="QualityControl">
          <QualityControl {...viewProps} />
        </SafeComponent>
      );
      case 'inventory': return (
        <SafeComponent componentName="PharmacyInventory">
          <PharmacyInventory {...viewProps} />
        </SafeComponent>
      );
      case 'interactions': return (
        <SafeComponent componentName="DrugInteractions">
          <DrugInteractions {...viewProps} />
        </SafeComponent>
      );
      case 'equipment': return (
        <SafeComponent componentName="EquipmentManagement">
          <EquipmentManagement {...viewProps} />
        </SafeComponent>
      );
      case 'dispensing': return (
        <SafeComponent componentName="MedicationDispensing">
          <MedicationDispensing {...viewProps} />
        </SafeComponent>
      );
      case 'lab-module': return (
        <SafeComponent componentName="LabModule">
          <LabModule {...viewProps} />
        </SafeComponent>
      );
      case 'lab-results-page': return (
        <SafeComponent componentName="LabResultsPage">
          <LabResultsPage {...viewProps} />
        </SafeComponent>
      );
      case 'pharmacy-module': return (
        <SafeComponent componentName="PharmacyModule">
          <PharmacyModule {...viewProps} />
        </SafeComponent>
      );
      case 'pharmacy-complete': return (
        <SafeComponent componentName="PharmacyModuleComplete">
          <PharmacyModuleComplete {...viewProps} />
        </SafeComponent>
      );
      case 'settings': return <SettingsPage {...viewProps} />;
      
      // Medical Components
      case 'prescriptions': return (
        <SafeComponent componentName="PrescriptionWriter">
          <PrescriptionWriter {...viewProps} />
        </SafeComponent>
      );
      case 'encounters': return (
        <SafeComponent componentName="MedicalEncounter">
          <MedicalEncounter {...viewProps} />
        </SafeComponent>
      );
      case 'vitals': return (
        <SafeComponent componentName="VitalsMonitoring">
          <VitalsMonitoring {...viewProps} />
        </SafeComponent>
      );
      
      // System Testing
      case 'system-testing': return <SystemTesting {...viewProps} />;
      
      // Security & Compliance
      case 'audit-log': return <AuditLog userRole={user?.role?.id || 'user'} />;
      case 'data-export-import': return <DataExportImport userRole={user?.role?.id || 'user'} />;
      case 'two-factor-auth': return <TwoFactorAuth user={user} />;
      case 'advanced-search': return (
        <AdvancedSearch
          userRole={user?.role?.id || 'user'}
          onSearch={(criteria) => {
            console.log('Search criteria:', criteria);
            // Handle search implementation
          }}
          searchCategories={[]}
        />
      );
      
      // Calendar Demo
      case 'calendar-demo': return <CalendarDemo />;
      
      // Admin-specific views
      case 'users':
        return <UserManagement {...viewProps} />;
      case 'system':
        return <SystemHealth {...viewProps} />;
      case 'reports':
        return <Reports {...viewProps} />;
      
      // Nurse-specific views - handled by NurseDashboardComplete
      case 'medications':
      case 'care-plans':
      case 'rounds':
        // For nurse users, redirect to the complete dashboard with the specific tab
        if (user?.role?.id === 'nurse') {
          const tabMap: { [key: string]: string } = {
            'medications': 'medications',
            'care-plans': 'careplans',
            'rounds': 'rounds'
          };
          return <NurseDashboardComplete {...viewProps} defaultTab={tabMap[safeCurrentView] || 'overview'} />;
        }
        // For other roles, show coming soon
        return <ComingSoonView />;

      // Lab-specific views
      case 'results': 
        if (user?.role?.id === 'lab') {
          return (
            <SafeComponent componentName="LabResultsPage">
              <LabResultsPage {...viewProps} />
            </SafeComponent>
          );
        }
        return <ComingSoonView />;
      
      default:
        return (
          <div className="p-6 space-y-6">
            <div className="flex items-center gap-4 mb-6">
              <motion.div whileHover="hover" whileTap="tap" variants={iconVariants}>
                <Button variant="ghost" onClick={() => onBack()}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
              </motion.div>
              <h1>{formatViewName(safeCurrentView)}</h1>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="text-center py-12"
            >
              <div className="space-y-4">
                <div className="text-6xl">🚧</div>
                <h3 className="text-xl font-semibold">Unknown Feature</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  This feature is not recognized. Please return to the dashboard.
                </p>
                <Button onClick={() => onBack()} className="mt-4">
                  Return to Dashboard
                </Button>
              </div>
            </motion.div>
          </div>
        );
    }
  };

  return renderView();
}