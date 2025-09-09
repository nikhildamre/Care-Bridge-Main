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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { toast } from "sonner@2.0.3";
import { 
  Calendar as CalendarIcon,
  Clock,
  User,
  Phone,
  Mail,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  Send,
  MessageSquare,
  Video,
  Stethoscope,
  ArrowLeft
} from "lucide-react";
import { cardVariants } from '../utils/animations';

interface AppointmentManagementProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

interface Appointment {
  id: string;
  patient_id: string;
  patient_name: string;
  patient_phone: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  appointment_type: string;
  status: 'scheduled' | 'confirmed' | 'checked-in' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  provider_id: string;
  provider_name: string;
  reason: string;
  notes: string;
  created_at: string;
  reminder_sent: boolean;
}

const mockAppointments: Appointment[] = [
  {
    id: 'APT001',
    patient_id: 'PAT001',
    patient_name: 'Sarah Johnson',
    patient_phone: '(555) 123-4567',
    appointment_date: '2024-01-15',
    start_time: '09:00',
    end_time: '09:30',
    appointment_type: 'Consultation',
    status: 'scheduled',
    provider_id: 'DOC001',
    provider_name: 'Dr. Emily Smith',
    reason: 'Annual checkup',
    notes: 'Patient requesting flu shot',
    created_at: '2024-01-10T10:00:00Z',
    reminder_sent: false
  },
  {
    id: 'APT002',
    patient_id: 'PAT002',
    patient_name: 'Michael Chen',
    patient_phone: '(555) 234-5678',
    appointment_date: '2024-01-15',
    start_time: '10:00',
    end_time: '10:45',
    appointment_type: 'Follow-up',
    status: 'confirmed',
    provider_id: 'DOC002',
    provider_name: 'Dr. James Wilson',
    reason: 'Diabetes management',
    notes: 'Bring current medication list',
    created_at: '2024-01-08T14:30:00Z',
    reminder_sent: true
  },
  {
    id: 'APT003',
    patient_id: 'PAT003',
    patient_name: 'Emma Davis',
    patient_phone: '(555) 345-6789',
    appointment_date: '2024-01-15',
    start_time: '14:00',
    end_time: '15:00',
    appointment_type: 'Physical Therapy',
    status: 'checked-in',
    provider_id: 'PT001',
    provider_name: 'Lisa Martinez, PT',
    reason: 'Knee rehabilitation',
    notes: 'Week 4 of treatment plan',
    created_at: '2024-01-05T09:15:00Z',
    reminder_sent: true
  }
];

export function AppointmentManagement({ user, patients, onNavigate, onBack, systemStatus }: AppointmentManagementProps) {
  const [selectedTab, setSelectedTab] = useState('today');
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);
  
  // Modal states
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [showEditAppointment, setShowEditAppointment] = useState(false);
  const [showReschedule, setShowReschedule] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  
  // Form state
  const [appointmentForm, setAppointmentForm] = useState({
    patient_id: '',
    appointment_date: '',
    start_time: '',
    appointment_type: 'Consultation',
    provider_id: '',
    reason: '',
    notes: '',
    duration: '30'
  });

  const appointmentTypes = [
    'Consultation',
    'Follow-up',
    'Physical Therapy',
    'Lab Work',
    'Imaging',
    'Procedure',
    'Vaccination',
    'Wellness Check'
  ];

  const providers = [
    { id: 'DOC001', name: 'Dr. Emily Smith', specialty: 'Family Medicine' },
    { id: 'DOC002', name: 'Dr. James Wilson', specialty: 'Internal Medicine' },
    { id: 'DOC003', name: 'Dr. Sarah Brown', specialty: 'Pediatrics' },
    { id: 'PT001', name: 'Lisa Martinez, PT', specialty: 'Physical Therapy' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'confirmed': return 'status-routine';
      case 'checked-in': return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'in-progress': return 'bg-yellow-50 text-yellow-800 border-yellow-200';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'bg-gray-50 text-gray-800 border-gray-200';
      case 'no-show': return 'status-critical';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return <CalendarIcon className="w-4 h-4" />;
      case 'confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'checked-in': return <User className="w-4 h-4" />;
      case 'in-progress': return <Stethoscope className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <XCircle className="w-4 h-4" />;
      case 'no-show': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const newAppointment: Appointment = {
      id: `APT${Date.now()}`,
      patient_id: appointmentForm.patient_id,
      patient_name: patients.find(p => p.id === appointmentForm.patient_id)?.firstName + ' ' + 
                   patients.find(p => p.id === appointmentForm.patient_id)?.lastName || 'Unknown Patient',
      patient_phone: patients.find(p => p.id === appointmentForm.patient_id)?.phone || '',
      appointment_date: appointmentForm.appointment_date,
      start_time: appointmentForm.start_time,
      end_time: calculateEndTime(appointmentForm.start_time, parseInt(appointmentForm.duration)),
      appointment_type: appointmentForm.appointment_type,
      status: 'scheduled',
      provider_id: appointmentForm.provider_id,
      provider_name: providers.find(p => p.id === appointmentForm.provider_id)?.name || '',
      reason: appointmentForm.reason,
      notes: appointmentForm.notes,
      created_at: new Date().toISOString(),
      reminder_sent: false
    };

    setAppointments(prev => [...prev, newAppointment]);
    
    // Reset form
    setAppointmentForm({
      patient_id: '',
      appointment_date: '',
      start_time: '',
      appointment_type: 'Consultation',
      provider_id: '',
      reason: '',
      notes: '',
      duration: '30'
    });
    
    setShowNewAppointment(false);
    setLoading(false);
    toast.success('Appointment scheduled successfully');
  };

  const calculateEndTime = (startTime: string, duration: number) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const endDate = new Date();
    endDate.setHours(hours, minutes + duration);
    return endDate.toTimeString().slice(0, 5);
  };

  const handleStatusChange = (appointmentId: string, newStatus: string) => {
    setAppointments(prev =>
      prev.map(apt =>
        apt.id === appointmentId ? { ...apt, status: newStatus as any } : apt
      )
    );
    toast.success(`Appointment status updated to ${newStatus}`);
  };

  const handleSendReminder = (appointment: Appointment) => {
    setAppointments(prev =>
      prev.map(apt =>
        apt.id === appointment.id ? { ...apt, reminder_sent: true } : apt
      )
    );
    toast.success(`Reminder sent to ${appointment.patient_name}`);
  };

  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = appointment.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         appointment.provider_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || appointment.status === filterStatus;
    const matchesDate = selectedTab === 'all' || 
                       (selectedTab === 'today' && appointment.appointment_date === new Date().toISOString().split('T')[0]) ||
                       (selectedTab === 'upcoming' && new Date(appointment.appointment_date) > new Date());
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const todayAppointments = appointments.filter(apt => 
    apt.appointment_date === new Date().toISOString().split('T')[0]
  );
  const upcomingAppointments = appointments.filter(apt => 
    new Date(apt.appointment_date) > new Date()
  );
  const completedToday = todayAppointments.filter(apt => apt.status === 'completed').length;
  const pendingToday = todayAppointments.filter(apt => 
    ['scheduled', 'confirmed', 'checked-in'].includes(apt.status)
  ).length;

  const statCards = [
    { title: "Today's Appointments", value: todayAppointments.length, icon: CalendarIcon, color: "blue" },
    { title: "Completed Today", value: completedToday, icon: CheckCircle, color: "green" },
    { title: "Pending Today", value: pendingToday, icon: Clock, color: "orange" },
    { title: "Upcoming This Week", value: upcomingAppointments.length, icon: User, color: "purple" }
  ];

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
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="flex items-center gap-3">
                  <CalendarIcon className="w-7 h-7 text-primary" />
                  <span>Appointment Management</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Schedule, manage, and track patient appointments
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowNewAppointment(true)} disabled={loading}>
                <Plus className="w-4 h-4 mr-2" />
                New Appointment
              </Button>
              <Button variant="outline" onClick={() => toast.success('Refreshing appointments...')}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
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
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 bg-${stat.color}-100 dark:bg-${stat.color}-900/20 rounded-lg flex items-center justify-center`}>
                      <stat.icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="all">All Appointments</TabsTrigger>
          </TabsList>

          <div className="flex gap-4 items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search appointments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter status" />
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
          </div>

          <TabsContent value={selectedTab} className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-primary" />
                  {selectedTab === 'today' && "Today's Appointments"}
                  {selectedTab === 'upcoming' && "Upcoming Appointments"}
                  {selectedTab === 'all' && "All Appointments"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAppointments.map((appointment) => (
                      <TableRow key={appointment.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(appointment.status)}
                            <Badge variant="outline" className={getStatusColor(appointment.status)}>
                              {appointment.status}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{appointment.start_time} - {appointment.end_time}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(appointment.appointment_date).toLocaleDateString()}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{appointment.patient_name}</p>
                            <p className="text-sm text-muted-foreground">{appointment.patient_phone}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{appointment.provider_name}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{appointment.appointment_type}</Badge>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{appointment.reason}</p>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {appointment.status === 'scheduled' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleStatusChange(appointment.id, 'confirmed')}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                            )}
                            {appointment.status === 'confirmed' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleStatusChange(appointment.id, 'checked-in')}
                              >
                                <User className="w-4 h-4" />
                              </Button>
                            )}
                            {!appointment.reminder_sent && ['scheduled', 'confirmed'].includes(appointment.status) && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleSendReminder(appointment)}
                              >
                                <Send className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedAppointment(appointment);
                                setShowEditAppointment(true);
                              }}
                            >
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
        </Tabs>
      </div>

      {/* New Appointment Dialog */}
      <Dialog open={showNewAppointment} onOpenChange={setShowNewAppointment}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Schedule New Appointment</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateAppointment} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patient">Patient</Label>
                <Select
                  value={appointmentForm.patient_id}
                  onValueChange={(value) => setAppointmentForm(prev => ({ ...prev, patient_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="provider">Provider</Label>
                <Select
                  value={appointmentForm.provider_id}
                  onValueChange={(value) => setAppointmentForm(prev => ({ ...prev, provider_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((provider) => (
                      <SelectItem key={provider.id} value={provider.id}>
                        {provider.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  type="date"
                  value={appointmentForm.appointment_date}
                  onChange={(e) => setAppointmentForm(prev => ({ ...prev, appointment_date: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <Input
                  type="time"
                  value={appointmentForm.start_time}
                  onChange={(e) => setAppointmentForm(prev => ({ ...prev, start_time: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (min)</Label>
                <Select
                  value={appointmentForm.duration}
                  onValueChange={(value) => setAppointmentForm(prev => ({ ...prev, duration: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 min</SelectItem>
                    <SelectItem value="30">30 min</SelectItem>
                    <SelectItem value="45">45 min</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Appointment Type</Label>
              <Select
                value={appointmentForm.appointment_type}
                onValueChange={(value) => setAppointmentForm(prev => ({ ...prev, appointment_type: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {appointmentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Visit</Label>
              <Input
                placeholder="Enter reason for appointment"
                value={appointmentForm.reason}
                onChange={(e) => setAppointmentForm(prev => ({ ...prev, reason: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                placeholder="Additional notes or instructions"
                value={appointmentForm.notes}
                onChange={(e) => setAppointmentForm(prev => ({ ...prev, notes: e.target.value }))}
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
    </div>
  );
}