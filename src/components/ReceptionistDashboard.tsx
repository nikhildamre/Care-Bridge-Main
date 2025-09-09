import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Checkbox } from "./ui/checkbox";
import { CalendarPicker, AppointmentDatePicker } from "./CalendarPicker";
import { Calendar as CalendarComponent } from "./ui/calendar";
import { Separator } from "./ui/separator";
import { toast } from "sonner@2.0.3";
import { 
  CalendarDays,
  CheckCircle,
  Clock,
  DollarSign,
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  CreditCard,
  FileText,
  AlertCircle,
  UserCheck,
  Calendar,
  Timer,
  Users,
  TrendingUp,
  Edit,
  Trash2,
  Eye,
  Download,
  Upload,
  MoreHorizontal,
  X,
  MapPin,
  UserPlus,
  PhoneCall,
  MessageSquare,
  Bell,
  Settings,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertTriangle
} from "lucide-react";
import { receptionistApi, type Appointment, type Patient, type CheckInData } from '../utils/api/receptionistApi';

interface ReceptionistDashboardProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

interface DashboardStats {
  totalAppointments: number;
  scheduledAppointments: number;
  checkedInPatients: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalRevenue: number;
  averageWaitTime: number;
  insuranceVerificationNeeded: number;
}

export function ReceptionistDashboard({ user, patients, onNavigate, onBack, systemStatus }: ReceptionistDashboardProps) {
  // State management
  const [selectedTab, setSelectedTab] = useState('overview');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patientList, setPatientList] = useState<Patient[]>([]);
  const [doctorList, setDoctorList] = useState<any[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDoctor, setFilterDoctor] = useState('all');
  const [selectedAppointments, setSelectedAppointments] = useState<string[]>([]);
  
  // Modal states
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [showEditAppointment, setShowEditAppointment] = useState(false);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [showEditPatient, setShowEditPatient] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);
  
  // Selected items
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  // Form states
  const [newAppointment, setNewAppointment] = useState({
    patient_id: '',
    doctor_id: '',
    title: '',
    reason: '',
    date: '',
    start_time: '',
    duration: 30,
    notes: ''
  });

  const [newPatient, setNewPatient] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    date_of_birth: '',
    gender: '',
    address: '',
    insurance_provider: '',
    insurance_number: '',
    emergency_contact_name: '',
    emergency_contact_phone: ''
  });

  const [checkInData, setCheckInData] = useState({
    insurance_verified: false,
    copay_amount: 0,
    copay_paid: false,
    forms_completed: false,
    emergency_contact_name: '',
    emergency_contact_phone: '',
    notes: ''
  });

  // Animation variants
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.3,
        ease: "easeOut"
      }
    })
  };

  const appointmentVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 }
  };

  // Initialize data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Load appointments when date changes
  useEffect(() => {
    loadAppointments();
  }, [selectedDate, filterStatus, filterDoctor]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      if (systemStatus?.mode === 'demo') {
        // Use mock data for demo mode
        const mockData = receptionistApi.generateMockData();
        setAppointments(mockData.appointments);
        setPatientList(mockData.patients);
        setDoctorList(mockData.doctors);
        
        // Mock dashboard stats
        setDashboardStats({
          totalAppointments: mockData.appointments.length,
          scheduledAppointments: mockData.appointments.filter(a => a.status === 'scheduled' || a.status === 'confirmed').length,
          checkedInPatients: mockData.appointments.filter(a => a.status === 'checked-in').length,
          completedAppointments: mockData.appointments.filter(a => a.status === 'completed').length,
          cancelledAppointments: 0,
          totalRevenue: mockData.appointments.reduce((sum, a) => sum + (a.copay || 0), 0),
          averageWaitTime: 15,
          insuranceVerificationNeeded: 1
        });
      } else {
        // Load from API
        await Promise.all([
          loadAppointments(),
          loadPatients(),
          loadDoctors(),
          loadDashboardStats()
        ]);
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadAppointments = async () => {
    try {
      const result = await receptionistApi.getAppointments({
        date: selectedDate.toISOString().split('T')[0],
        status: filterStatus !== 'all' ? filterStatus : undefined,
        doctor_id: filterDoctor !== 'all' ? filterDoctor : undefined
      });

      if (result.success && result.data) {
        setAppointments(result.data.appointments);
      } else {
        toast.error(result.error || 'Failed to load appointments');
      }
    } catch (error) {
      console.error('Error loading appointments:', error);
      toast.error('Failed to load appointments');
    }
  };

  const loadPatients = async () => {
    try {
      const result = await receptionistApi.getPatients();
      if (result.success && result.data) {
        setPatientList(result.data.patients);
      }
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  const loadDoctors = async () => {
    try {
      const result = await receptionistApi.getDoctors();
      if (result.success && result.data) {
        setDoctorList(result.data.doctors);
      }
    } catch (error) {
      console.error('Error loading doctors:', error);
    }
  };

  const loadDashboardStats = async () => {
    try {
      const result = await receptionistApi.getDashboardStats(selectedDate.toISOString().split('T')[0]);
      if (result.success && result.data) {
        setDashboardStats(result.data.stats);
      }
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  // Event handlers
  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const startDateTime = new Date(`${newAppointment.date}T${newAppointment.start_time}`);
      const endDateTime = new Date(startDateTime.getTime() + newAppointment.duration * 60000);

      const appointmentData = {
        patient_id: newAppointment.patient_id,
        doctor_id: newAppointment.doctor_id,
        receptionist_id: user.id,
        title: newAppointment.title,
        reason: newAppointment.reason,
        start_time: startDateTime.toISOString(),
        end_time: endDateTime.toISOString(),
        duration: newAppointment.duration,
        notes: newAppointment.notes,
        status: 'scheduled' as const
      };

      if (systemStatus?.mode === 'demo') {
        // Demo mode - add to local state
        const patient = patientList.find(p => p.id === newAppointment.patient_id);
        const doctor = doctorList.find(d => d.id === newAppointment.doctor_id);
        
        const newApt: Appointment = {
          id: `A${Date.now()}`,
          ...appointmentData,
          patient_name: patient ? `${patient.first_name} ${patient.last_name}` : 'Unknown',
          patient_phone: patient?.phone || '',
          patient_email: patient?.email || '',
          doctor_name: doctor ? `Dr. ${doctor.first_name} ${doctor.last_name}` : 'Unknown',
          insurance_verified: false,
          reminder_sent: false
        };

        setAppointments(prev => [...prev, newApt]);
        toast.success('Appointment scheduled successfully');
      } else {
        const result = await receptionistApi.createAppointment(appointmentData);
        
        if (result.success) {
          toast.success('Appointment scheduled successfully');
          await loadAppointments();
          await loadDashboardStats();
        } else {
          toast.error(result.error || 'Failed to schedule appointment');
          return;
        }
      }

      // Reset form and close modal
      setNewAppointment({
        patient_id: '',
        doctor_id: '',
        title: '',
        reason: '',
        date: '',
        start_time: '',
        duration: 30,
        notes: ''
      });
      setShowNewAppointment(false);
    } catch (error) {
      console.error('Error creating appointment:', error);
      toast.error('Failed to schedule appointment');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAppointmentStatus = async (appointmentId: string, newStatus: string) => {
    setLoading(true);
    try {
      if (systemStatus?.mode === 'demo') {
        // Demo mode - update local state
        setAppointments(prev =>
          prev.map(apt =>
            apt.id === appointmentId
              ? { ...apt, status: newStatus as any }
              : apt
          )
        );
        toast.success(`Appointment ${newStatus}`);
      } else {
        const result = await receptionistApi.updateAppointment(appointmentId, { status: newStatus as any });
        
        if (result.success) {
          toast.success(`Appointment ${newStatus}`);
          await loadAppointments();
          await loadDashboardStats();
        } else {
          toast.error(result.error || 'Failed to update appointment');
        }
      }
    } catch (error) {
      console.error('Error updating appointment status:', error);
      toast.error('Failed to update appointment');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowCheckIn(true);
  };

  const handleCompleteCheckIn = async () => {
    if (!selectedAppointment) return;

    setLoading(true);
    try {
      const checkInInfo: CheckInData = {
        appointment_id: selectedAppointment.id,
        check_in_time: new Date().toISOString(),
        insurance_verified: checkInData.insurance_verified,
        copay_amount: checkInData.copay_amount,
        copay_paid: checkInData.copay_paid,
        forms_completed: checkInData.forms_completed,
        emergency_contact_name: checkInData.emergency_contact_name,
        emergency_contact_phone: checkInData.emergency_contact_phone,
        notes: checkInData.notes
      };

      if (systemStatus?.mode === 'demo') {
        // Demo mode - update local state
        setAppointments(prev =>
          prev.map(apt =>
            apt.id === selectedAppointment.id
              ? { ...apt, status: 'checked-in' }
              : apt
          )
        );
        toast.success('Patient checked in successfully');
      } else {
        const result = await receptionistApi.checkInPatient(checkInInfo);
        
        if (result.success) {
          toast.success('Patient checked in successfully');
          await loadAppointments();
          await loadDashboardStats();
        } else {
          toast.error(result.error || 'Failed to check in patient');
          return;
        }
      }

      // Reset and close
      setCheckInData({
        insurance_verified: false,
        copay_amount: 0,
        copay_paid: false,
        forms_completed: false,
        emergency_contact_name: '',
        emergency_contact_phone: '',
        notes: ''
      });
      setShowCheckIn(false);
      setSelectedAppointment(null);
    } catch (error) {
      console.error('Error checking in patient:', error);
      toast.error('Failed to check in patient');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (systemStatus?.mode === 'demo') {
        // Demo mode - add to local state
        const patient: Patient = {
          id: `P${Date.now()}`,
          ...newPatient
        };
        setPatientList(prev => [...prev, patient]);
        toast.success('Patient added successfully');
      } else {
        const result = await receptionistApi.createPatient(newPatient);
        
        if (result.success) {
          toast.success('Patient added successfully');
          await loadPatients();
        } else {
          toast.error(result.error || 'Failed to add patient');
          return;
        }
      }

      // Reset form and close modal
      setNewPatient({
        first_name: '',
        last_name: '',
        phone: '',
        email: '',
        date_of_birth: '',
        gender: '',
        address: '',
        insurance_provider: '',
        insurance_number: '',
        emergency_contact_name: '',
        emergency_contact_phone: ''
      });
      setShowNewPatient(false);
    } catch (error) {
      console.error('Error creating patient:', error);
      toast.error('Failed to add patient');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedAppointments.length === 0) {
      toast.error('Please select appointments first');
      return;
    }

    setLoading(true);
    try {
      switch (action) {
        case 'cancel':
          await Promise.all(
            selectedAppointments.map(id =>
              handleUpdateAppointmentStatus(id, 'cancelled')
            )
          );
          break;
        case 'confirm':
          await Promise.all(
            selectedAppointments.map(id =>
              handleUpdateAppointmentStatus(id, 'confirmed')
            )
          );
          break;
        case 'export':
          // Export functionality
          exportAppointments(selectedAppointments);
          break;
        default:
          break;
      }
      
      setSelectedAppointments([]);
      setShowBulkActions(false);
      toast.success(`Bulk action completed for ${selectedAppointments.length} appointments`);
    } catch (error) {
      console.error('Error performing bulk action:', error);
      toast.error('Failed to perform bulk action');
    } finally {
      setLoading(false);
    }
  };

  const exportAppointments = (appointmentIds: string[]) => {
    const appointmentsToExport = appointments.filter(apt => appointmentIds.includes(apt.id));
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Date,Time,Patient,Doctor,Type,Status,Phone,Email\n" +
      appointmentsToExport.map(apt => 
        `${apt.start_time.split('T')[0]},${apt.start_time.split('T')[1].slice(0,5)},${apt.patient_name},${apt.doctor_name},${apt.title},${apt.status},${apt.patient_phone},${apt.patient_email}`
      ).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `appointments_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'status-routine';
      case 'confirmed': return 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800';
      case 'checked-in': return 'bg-green-50 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800';
      case 'in-progress': return 'status-urgent';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'bg-gray-50 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-300 dark:border-gray-800';
      case 'no-show': return 'status-critical';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return <Calendar className="w-4 h-4" />;
      case 'confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'checked-in': return <UserCheck className="w-4 h-4" />;
      case 'in-progress': return <Timer className="w-4 h-4" />;
      case 'completed': return <CheckCircle2 className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      case 'no-show': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = apt.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         apt.doctor_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         apt.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  }).sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());

  const filteredPatients = patientList.filter(patient => 
    patient.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.phone?.includes(searchQuery) ||
    patient.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
          >
            <div>
              <h1 className="flex items-center gap-3">
                <UserCheck className="w-7 h-7 text-primary" />
                <span>Reception Dashboard</span>
              </h1>
              <p className="text-muted-foreground mt-1">
                Patient scheduling, check-ins, and front desk operations
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowNewAppointment(true)} disabled={loading}>
                <Plus className="w-4 h-4 mr-2" />
                New Appointment
              </Button>
              <Button variant="outline" onClick={() => setShowNewPatient(true)} disabled={loading}>
                <UserPlus className="w-4 h-4 mr-2" />
                Add Patient
              </Button>
              <Button variant="outline" onClick={loadInitialData} disabled={loading}>
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Dashboard Stats */}
        {dashboardStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Today's Appointments",
                value: dashboardStats.totalAppointments,
                icon: CalendarDays,
                color: "blue",
                trend: `${dashboardStats.scheduledAppointments} scheduled`,
                change: "+3 from yesterday"
              },
              {
                title: "Checked In",
                value: dashboardStats.checkedInPatients,
                icon: UserCheck,
                color: "green",
                trend: `${dashboardStats.completedAppointments} completed`,
                change: "On track"
              },
              {
                title: "Waiting",
                value: dashboardStats.checkedInPatients,
                icon: Clock,
                color: "orange",
                trend: `Avg wait: ${Math.round(dashboardStats.averageWaitTime)}min`,
                change: "-5min from avg"
              },
              {
                title: "Today's Revenue",
                value: `$${dashboardStats.totalRevenue}`,
                icon: DollarSign,
                color: "purple",
                trend: `${dashboardStats.completedAppointments} completed`,
                change: "+12% from yesterday"
              }
            ].map((stat, index) => (
              <motion.div
                key={stat.title}
                custom={index}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
                whileHover={{ scale: 1.02, y: -2 }}
              >
                <Card className="medical-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 bg-${stat.color}-100 dark:bg-${stat.color}-900/20 rounded-lg flex items-center justify-center`}>
                          <stat.icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{stat.title}</p>
                          <p className="text-2xl font-bold">{stat.value}</p>
                          <p className="text-xs text-muted-foreground">{stat.trend}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-green-600">
                          <TrendingUp className="w-3 h-3" />
                          <span className="text-xs">{stat.change}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="patients">Patients</TabsTrigger>
            <TabsTrigger value="checkin">Check-in</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Today's Schedule */}
              <div className="lg:col-span-2">
                <Card className="medical-card">
                  <CardHeader className="medical-header">
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="w-5 h-5 text-primary" />
                        Today's Schedule
                      </div>
                      <Badge variant="outline">
                        {appointments.length} appointments
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <AnimatePresence>
                      {appointments.slice(0, 5).map((appointment, index) => (
                        <motion.div
                          key={appointment.id}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          variants={appointmentVariants}
                          transition={{ delay: index * 0.1 }}
                          className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="text-center min-w-[60px]">
                                <div className="font-medium">
                                  {new Date(appointment.start_time).toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: false
                                  })}
                                </div>
                                <div className="text-xs text-muted-foreground">{appointment.duration}min</div>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-medium">{appointment.patient_name}</p>
                                  <Badge variant="outline" className={getStatusColor(appointment.status)}>
                                    {getStatusIcon(appointment.status)}
                                    <span className="ml-1 capitalize">{appointment.status}</span>
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {appointment.title} • {appointment.doctor_name}
                                </p>
                                <p className="text-sm text-muted-foreground">{appointment.reason}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {appointment.status === 'confirmed' && (
                                <Button size="sm" onClick={() => handleCheckIn(appointment)}>
                                  <UserCheck className="w-4 h-4 mr-2" />
                                  Check In
                                </Button>
                              )}
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions & Notifications */}
              <div className="space-y-6">
                {/* Quick Actions */}
                <Card className="medical-card">
                  <CardHeader className="medical-header">
                    <CardTitle className="flex items-center gap-2">
                      <Plus className="w-5 h-5 text-primary" />
                      Quick Actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button 
                      className="w-full justify-start" 
                      variant="outline"
                      onClick={() => setShowNewAppointment(true)}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Schedule Appointment
                    </Button>
                    <Button 
                      className="w-full justify-start" 
                      variant="outline"
                      onClick={() => setShowNewPatient(true)}
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add New Patient
                    </Button>
                    <Button className="w-full justify-start" variant="outline">
                      <PhoneCall className="w-4 h-4 mr-2" />
                      Call Patient
                    </Button>
                    <Button className="w-full justify-start" variant="outline">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Process Payment
                    </Button>
                    <Button className="w-full justify-start" variant="outline">
                      <FileText className="w-4 h-4 mr-2" />
                      Print Forms
                    </Button>
                    <Button className="w-full justify-start" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Export Schedule
                    </Button>
                  </CardContent>
                </Card>

                {/* Notifications */}
                <Card className="medical-card">
                  <CardHeader className="medical-header">
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-primary" />
                      Notifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                        <p className="text-sm font-medium text-orange-800 dark:text-orange-300">Insurance Verification</p>
                      </div>
                      <p className="text-sm text-orange-700 dark:text-orange-400 mt-1">
                        {dashboardStats?.insuranceVerificationNeeded || 0} patients need insurance verification
                      </p>
                    </div>
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Reminder Calls</p>
                      </div>
                      <p className="text-sm text-blue-700 dark:text-blue-400 mt-1">
                        5 patients scheduled for tomorrow need reminder calls
                      </p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                        <p className="text-sm font-medium text-green-800 dark:text-green-300">All Set</p>
                      </div>
                      <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                        No overdue tasks for today
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Appointments Management
                  </CardTitle>
                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search appointments..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="checked-in">Checked In</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filterDoctor} onValueChange={setFilterDoctor}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="All Doctors" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Doctors</SelectItem>
                        {doctorList.map(doctor => (
                          <SelectItem key={doctor.id} value={doctor.id}>
                            Dr. {doctor.first_name} {doctor.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedAppointments.length > 0 && (
                      <Button variant="outline" onClick={() => setShowBulkActions(true)}>
                        <Settings className="w-4 h-4 mr-2" />
                        Bulk Actions ({selectedAppointments.length})
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedAppointments.length === filteredAppointments.length && filteredAppointments.length > 0}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedAppointments(filteredAppointments.map(apt => apt.id));
                            } else {
                              setSelectedAppointments([]);
                            }
                          }}
                        />
                      </TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAppointments.map((appointment) => (
                      <TableRow key={appointment.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedAppointments.includes(appointment.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedAppointments(prev => [...prev, appointment.id]);
                              } else {
                                setSelectedAppointments(prev => prev.filter(id => id !== appointment.id));
                              }
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">
                            {new Date(appointment.start_time).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: false
                            })}
                          </div>
                          <div className="text-xs text-muted-foreground">{appointment.duration}min</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{appointment.patient_name}</div>
                        </TableCell>
                        <TableCell>{appointment.doctor_name}</TableCell>
                        <TableCell>{appointment.title}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusColor(appointment.status)}>
                            {getStatusIcon(appointment.status)}
                            <span className="ml-1 capitalize">{appointment.status}</span>
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="w-3 h-3" />
                              {appointment.patient_phone}
                            </div>
                            {appointment.patient_email && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Mail className="w-3 h-3" />
                                {appointment.patient_email}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {appointment.status === 'confirmed' && (
                              <Button size="sm" onClick={() => handleCheckIn(appointment)}>
                                <UserCheck className="w-4 h-4 mr-1" />
                                Check In
                              </Button>
                            )}
                            {appointment.status === 'scheduled' && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleUpdateAppointmentStatus(appointment.id, 'confirmed')}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Confirm
                              </Button>
                            )}
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule Tab */}
          <TabsContent value="schedule" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Calendar */}
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Calendar
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CalendarComponent
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="rounded-md"
                  />
                </CardContent>
              </Card>

              {/* Day View */}
              <div className="lg:col-span-3">
                <Card className="medical-card">
                  <CardHeader className="medical-header">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <CalendarDays className="w-5 h-5 text-primary" />
                        {selectedDate.toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </CardTitle>
                      <Button onClick={() => setShowNewAppointment(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Appointment
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {/* Time slots */}
                      {Array.from({ length: 12 }, (_, i) => i + 8).map(hour => (
                        <div key={hour} className="flex items-center gap-4 py-2 border-b border-border/50">
                          <div className="w-16 text-sm text-muted-foreground font-medium">
                            {hour.toString().padStart(2, '0')}:00
                          </div>
                          <div className="flex-1">
                            {filteredAppointments
                              .filter(apt => {
                                const aptHour = new Date(apt.start_time).getHours();
                                return aptHour === hour;
                              })
                              .map(appointment => (
                                <div
                                  key={appointment.id}
                                  className={`p-3 rounded-lg mb-2 cursor-pointer transition-all hover:shadow-md ${
                                    appointment.status === 'scheduled' ? 'bg-blue-100 border-blue-300 dark:bg-blue-900/20 dark:border-blue-700' :
                                    appointment.status === 'confirmed' ? 'bg-green-100 border-green-300 dark:bg-green-900/20 dark:border-green-700' :
                                    appointment.status === 'checked-in' ? 'bg-orange-100 border-orange-300 dark:bg-orange-900/20 dark:border-orange-700' :
                                    appointment.status === 'completed' ? 'bg-gray-100 border-gray-300 dark:bg-gray-900/20 dark:border-gray-700' :
                                    'bg-red-100 border-red-300 dark:bg-red-900/20 dark:border-red-700'
                                  } border`}
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <div className="font-medium">{appointment.patient_name}</div>
                                      <div className="text-sm text-muted-foreground">
                                        {appointment.title} • {appointment.doctor_name}
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        {new Date(appointment.start_time).toLocaleTimeString('en-US', {
                                          hour: '2-digit',
                                          minute: '2-digit',
                                          hour12: false
                                        })} - {new Date(appointment.end_time).toLocaleTimeString('en-US', {
                                          hour: '2-digit',
                                          minute: '2-digit',
                                          hour12: false
                                        })}
                                      </div>
                                    </div>
                                    <Badge variant="outline" className={getStatusColor(appointment.status)}>
                                      {getStatusIcon(appointment.status)}
                                      <span className="ml-1 capitalize">{appointment.status}</span>
                                    </Badge>
                                  </div>
                                </div>
                              ))
                            }
                            {filteredAppointments.filter(apt => new Date(apt.start_time).getHours() === hour).length === 0 && (
                              <div className="text-sm text-muted-foreground italic py-2">No appointments</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Patients Tab */}
          <TabsContent value="patients" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    Patient Directory
                  </CardTitle>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search patients..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Button onClick={() => setShowNewPatient(true)}>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Patient
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Date of Birth</TableHead>
                      <TableHead>Insurance</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPatients.map((patient) => (
                      <TableRow key={patient.id}>
                        <TableCell>
                          <div className="font-medium">{patient.first_name} {patient.last_name}</div>
                          <div className="text-sm text-muted-foreground capitalize">{patient.gender}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="w-3 h-3" />
                              {patient.phone}
                            </div>
                            {patient.email && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Mail className="w-3 h-3" />
                                {patient.email}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(patient.date_of_birth).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {patient.insurance_provider && (
                            <div>
                              <div className="font-medium">{patient.insurance_provider}</div>
                              <div className="text-sm text-muted-foreground">{patient.insurance_number}</div>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                setNewAppointment(prev => ({ ...prev, patient_id: patient.id }));
                                setShowNewAppointment(true);
                              }}
                            >
                              <Calendar className="w-4 h-4 mr-1" />
                              Schedule
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Check-in Tab */}
          <TabsContent value="checkin" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Today's Check-ins */}
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-primary" />
                    Today's Check-ins
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {appointments
                    .filter(apt => apt.status === 'checked-in' || apt.status === 'in-progress')
                    .map((appointment) => (
                      <div key={appointment.id} className="p-4 border border-border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{appointment.patient_name}</div>
                            <div className="text-sm text-muted-foreground">
                              {appointment.title} • {appointment.doctor_name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Checked in at {new Date(appointment.start_time).toLocaleTimeString()}
                            </div>
                          </div>
                          <Badge variant="outline" className={getStatusColor(appointment.status)}>
                            {getStatusIcon(appointment.status)}
                            <span className="ml-1 capitalize">{appointment.status}</span>
                          </Badge>
                        </div>
                      </div>
                    ))}
                </CardContent>
              </Card>

              {/* Waiting Room */}
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Waiting Room
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {appointments
                    .filter(apt => apt.status === 'checked-in')
                    .map((appointment) => (
                      <div key={appointment.id} className="p-4 border border-border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{appointment.patient_name}</div>
                            <div className="text-sm text-muted-foreground">
                              Waiting for {appointment.doctor_name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Wait time: ~{Math.round(dashboardStats?.averageWaitTime || 15)} minutes
                            </div>
                          </div>
                          <Button 
                            size="sm"
                            onClick={() => handleUpdateAppointmentStatus(appointment.id, 'in-progress')}
                          >
                            Start Visit
                          </Button>
                        </div>
                      </div>
                    ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* New Appointment Modal */}
      <Dialog open={showNewAppointment} onOpenChange={setShowNewAppointment}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule New Appointment</DialogTitle>
            <DialogDescription>
              Create a new appointment for a patient
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateAppointment} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="patient">Patient *</Label>
                <Select value={newAppointment.patient_id} onValueChange={(value) => setNewAppointment(prev => ({ ...prev, patient_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patientList.map(patient => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.first_name} {patient.last_name} - {patient.phone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="doctor">Doctor *</Label>
                <Select value={newAppointment.doctor_id} onValueChange={(value) => setNewAppointment(prev => ({ ...prev, doctor_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctorList.map(doctor => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        Dr. {doctor.first_name} {doctor.last_name} - {doctor.specialization}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Appointment Type *</Label>
                <Input
                  id="title"
                  value={newAppointment.title}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Annual Checkup, Follow-up"
                  required
                />
              </div>
              <div>
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Select value={newAppointment.duration.toString()} onValueChange={(value) => setNewAppointment(prev => ({ ...prev, duration: parseInt(value) }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">60 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={newAppointment.date}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, date: e.target.value }))}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div>
                <Label htmlFor="time">Time *</Label>
                <Input
                  id="time"
                  type="time"
                  value={newAppointment.start_time}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, start_time: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="reason">Reason for Visit *</Label>
              <Input
                id="reason"
                value={newAppointment.reason}
                onChange={(e) => setNewAppointment(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Brief description of the visit reason"
                required
              />
            </div>

            <div>
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={newAppointment.notes}
                onChange={(e) => setNewAppointment(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Additional notes or special instructions"
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowNewAppointment(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Scheduling...' : 'Schedule Appointment'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* New Patient Modal */}
      <Dialog open={showNewPatient} onOpenChange={setShowNewPatient}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Patient</DialogTitle>
            <DialogDescription>
              Enter patient information to create a new patient record
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreatePatient} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={newPatient.first_name}
                  onChange={(e) => setNewPatient(prev => ({ ...prev, first_name: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={newPatient.last_name}
                  onChange={(e) => setNewPatient(prev => ({ ...prev, last_name: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={newPatient.phone}
                  onChange={(e) => setNewPatient(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="(555) 123-4567"
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newPatient.email}
                  onChange={(e) => setNewPatient(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="patient@email.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dob">Date of Birth *</Label>
                <Input
                  id="dob"
                  type="date"
                  value={newPatient.date_of_birth}
                  onChange={(e) => setNewPatient(prev => ({ ...prev, date_of_birth: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="gender">Gender *</Label>
                <Select value={newPatient.gender} onValueChange={(value) => setNewPatient(prev => ({ ...prev, gender: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={newPatient.address}
                onChange={(e) => setNewPatient(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Street address, City, State, ZIP"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="insurance">Insurance Provider</Label>
                <Input
                  id="insurance"
                  value={newPatient.insurance_provider}
                  onChange={(e) => setNewPatient(prev => ({ ...prev, insurance_provider: e.target.value }))}
                  placeholder="e.g., Blue Cross Blue Shield"
                />
              </div>
              <div>
                <Label htmlFor="insuranceNumber">Insurance Number</Label>
                <Input
                  id="insuranceNumber"
                  value={newPatient.insurance_number}
                  onChange={(e) => setNewPatient(prev => ({ ...prev, insurance_number: e.target.value }))}
                  placeholder="Insurance ID number"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="emergencyName">Emergency Contact Name</Label>
                <Input
                  id="emergencyName"
                  value={newPatient.emergency_contact_name}
                  onChange={(e) => setNewPatient(prev => ({ ...prev, emergency_contact_name: e.target.value }))}
                  placeholder="Emergency contact full name"
                />
              </div>
              <div>
                <Label htmlFor="emergencyPhone">Emergency Contact Phone</Label>
                <Input
                  id="emergencyPhone"
                  value={newPatient.emergency_contact_phone}
                  onChange={(e) => setNewPatient(prev => ({ ...prev, emergency_contact_phone: e.target.value }))}
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowNewPatient(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add Patient'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Check-in Modal */}
      <Dialog open={showCheckIn} onOpenChange={setShowCheckIn}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Patient Check-in</DialogTitle>
            <DialogDescription>
              Complete check-in process for {selectedAppointment?.patient_name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="font-medium">{selectedAppointment?.patient_name}</div>
              <div className="text-sm text-muted-foreground">
                {selectedAppointment?.title} • {selectedAppointment?.doctor_name}
              </div>
              <div className="text-sm text-muted-foreground">
                {selectedAppointment && new Date(selectedAppointment.start_time).toLocaleString()}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="insurance"
                  checked={checkInData.insurance_verified}
                  onCheckedChange={(checked) => setCheckInData(prev => ({ ...prev, insurance_verified: checked as boolean }))}
                />
                <Label htmlFor="insurance">Insurance verified</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="forms"
                  checked={checkInData.forms_completed}
                  onCheckedChange={(checked) => setCheckInData(prev => ({ ...prev, forms_completed: checked as boolean }))}
                />
                <Label htmlFor="forms">Forms completed</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="copay"
                  checked={checkInData.copay_paid}
                  onCheckedChange={(checked) => setCheckInData(prev => ({ ...prev, copay_paid: checked as boolean }))}
                />
                <Label htmlFor="copay">Copay paid</Label>
              </div>

              {checkInData.copay_paid && (
                <div>
                  <Label htmlFor="copayAmount">Copay Amount ($)</Label>
                  <Input
                    id="copayAmount"
                    type="number"
                    step="0.01"
                    value={checkInData.copay_amount}
                    onChange={(e) => setCheckInData(prev => ({ ...prev, copay_amount: parseFloat(e.target.value) || 0 }))}
                    placeholder="0.00"
                  />
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="checkInNotes">Notes</Label>
              <Textarea
                id="checkInNotes"
                value={checkInData.notes}
                onChange={(e) => setCheckInData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any additional notes..."
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowCheckIn(false)}>
                Cancel
              </Button>
              <Button onClick={handleCompleteCheckIn} disabled={loading}>
                {loading ? 'Checking in...' : 'Complete Check-in'}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Actions Modal */}
      <Dialog open={showBulkActions} onOpenChange={setShowBulkActions}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Actions</DialogTitle>
            <DialogDescription>
              Perform actions on {selectedAppointments.length} selected appointments
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Button className="w-full" onClick={() => handleBulkAction('confirm')}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Confirm All Selected
            </Button>
            <Button className="w-full" variant="outline" onClick={() => handleBulkAction('cancel')}>
              <XCircle className="w-4 h-4 mr-2" />
              Cancel All Selected
            </Button>
            <Button className="w-full" variant="outline" onClick={() => handleBulkAction('export')}>
              <Download className="w-4 h-4 mr-2" />
              Export Selected
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}