import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Calendar as CalendarComponent } from "./ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { 
  Calendar, 
  Clock, 
  Plus, 
  Search, 
  Filter, 
  Users, 
  CalendarDays,
  CheckCircle,
  AlertTriangle,
  Timer,
  Eye,
  Edit,
  Trash2
} from "lucide-react";
import { DashboardProps, Appointment } from '../types';
import { cardVariants } from '../utils/animations';
import { getStatusColor, formatTime, formatDate } from '../utils/helpers';
import { toast } from "sonner@2.0.3";

export function AppointmentScheduling({ user, patients, onNavigate, onBack }: DashboardProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const [newAppointment, setNewAppointment] = useState({
    patientId: '',
    provider: '',
    type: '',
    date: '',
    time: '',
    duration: 30,
    reason: '',
    notes: ''
  });

  useEffect(() => {
    // Mock appointments data
    const mockAppointments: Appointment[] = [
      {
        id: 'A001',
        patientId: 'P001',
        patientName: 'John Smith',
        patientPhone: '(555) 123-4567',
        patientEmail: 'john.smith@email.com',
        provider: 'Dr. Sarah Johnson',
        type: 'Annual Checkup',
        date: selectedDate.toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '09:30',
        duration: 30,
        status: 'confirmed',
        reason: 'Annual physical examination',
        insuranceVerified: true,
        copay: 25,
        reminder: true
      },
      {
        id: 'A002',
        patientId: 'P002',
        patientName: 'Maria Garcia',
        patientPhone: '(555) 234-5678',
        provider: 'Dr. Michael Chen',
        type: 'Follow-up',
        date: selectedDate.toISOString().split('T')[0],
        startTime: '10:30',
        endTime: '10:45',
        duration: 15,
        status: 'checked-in',
        reason: 'Blood pressure check',
        insuranceVerified: true,
        copay: 15,
        reminder: true
      },
      {
        id: 'A003',
        patientId: 'P003',
        patientName: 'David Wilson',
        patientPhone: '(555) 345-6789',
        provider: 'Dr. Emily Rodriguez',
        type: 'Consultation',
        date: selectedDate.toISOString().split('T')[0],
        startTime: '14:00',
        endTime: '14:30',
        duration: 30,
        status: 'scheduled',
        reason: 'Anxiety management consultation',
        insuranceVerified: false,
        reminder: false
      }
    ];

    setAppointments(mockAppointments);
  }, [selectedDate]);

  const todayAppointments = appointments.filter(apt => apt.date === selectedDate.toISOString().split('T')[0]);
  const confirmedToday = todayAppointments.filter(apt => apt.status === 'confirmed').length;
  const completedToday = todayAppointments.filter(apt => apt.status === 'completed').length;
  const pendingToday = todayAppointments.filter(apt => apt.status === 'scheduled').length;

  const filteredAppointments = todayAppointments.filter(apt => {
    const matchesSearch = apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         apt.provider.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || apt.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleScheduleAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === newAppointment.patientId);
    if (!patient) return;

    const appointment: Appointment = {
      id: `A${Date.now()}`,
      patient_id: newAppointment.patientId,
      patientId: newAppointment.patientId, // Legacy support
      patient_name: `${patient.first_name || patient.firstName} ${patient.last_name || patient.lastName}`,
      patientName: `${patient.first_name || patient.firstName} ${patient.last_name || patient.lastName}`, // Legacy support
      patient_phone: patient.phone || '',
      patientPhone: patient.phone || '', // Legacy support
      patient_email: patient.email || '',
      patientEmail: patient.email || '', // Legacy support
      provider: newAppointment.provider,
      type: newAppointment.type,
      appointment_date: newAppointment.date,
      date: newAppointment.date, // Legacy support
      appointment_time: newAppointment.time,
      startTime: newAppointment.time, // Legacy support
      end_time: new Date(new Date(`${newAppointment.date}T${newAppointment.time}`).getTime() + newAppointment.duration * 60000)
        .toTimeString().slice(0, 5),
      endTime: new Date(new Date(`${newAppointment.date}T${newAppointment.time}`).getTime() + newAppointment.duration * 60000)
        .toTimeString().slice(0, 5), // Legacy support
      duration: newAppointment.duration,
      status: 'scheduled',
      reason: newAppointment.reason,
      notes: newAppointment.notes,
      insurance_verified: false,
      insuranceVerified: false, // Legacy support
      reminder: false
    };

    setAppointments(prev => [...prev, appointment]);
    setShowNewAppointment(false);
    setNewAppointment({
      patientId: '',
      provider: '',
      type: '',
      date: '',
      time: '',
      duration: 30,
      reason: '',
      notes: ''
    });
    toast.success('Appointment scheduled successfully!');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h1>Appointment Scheduling</h1>
          <p className="text-muted-foreground">Manage patient appointments and scheduling</p>
        </div>
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button onClick={() => setShowNewAppointment(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New Appointment
            </Button>
          </motion.div>
          <Button variant="outline">
            <CalendarDays className="w-4 h-4 mr-2" />
            View Calendar
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { title: "Today's Appointments", value: todayAppointments.length, icon: Calendar, color: "blue" },
          { title: "Confirmed", value: confirmedToday, icon: CheckCircle, color: "green" },
          { title: "Pending", value: pendingToday, icon: Clock, color: "orange" },
          { title: "Completed", value: completedToday, icon: Users, color: "purple" }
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
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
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

      <Tabs defaultValue="schedule" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="patients">Patient Queue</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Date Picker */}
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>Select Date</CardTitle>
              </CardHeader>
              <CardContent>
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>

            {/* Appointments List */}
            <div className="lg:col-span-3">
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <div className="flex items-center justify-between">
                    <CardTitle>
                      Appointments for {formatDate(selectedDate.toISOString())}
                    </CardTitle>
                    <div className="flex gap-2">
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
                          <SelectValue placeholder="Filter status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Status</SelectItem>
                          <SelectItem value="scheduled">Scheduled</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="checked-in">Checked In</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <AnimatePresence>
                      {filteredAppointments.map((appointment, index) => (
                        <motion.div
                          key={appointment.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ delay: index * 0.1 }}
                          className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="text-center min-w-[80px]">
                                <div className="font-medium text-lg">{appointment.startTime}</div>
                                <div className="text-xs text-muted-foreground">
                                  {appointment.duration} min
                                </div>
                              </div>
                              <Avatar className="w-10 h-10">
                                <AvatarFallback className="bg-cb-100 text-cb-800">
                                  {appointment.patientName.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <p className="font-medium text-lg">{appointment.patientName}</p>
                                  <Badge variant="outline" className={getStatusColor(appointment.status)}>
                                    {appointment.status}
                                  </Badge>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                                  <div>
                                    <p><strong>Type:</strong> {appointment.type}</p>
                                    <p><strong>Provider:</strong> {appointment.provider}</p>
                                  </div>
                                  <div>
                                    <p><strong>Phone:</strong> {appointment.patientPhone}</p>
                                    <p><strong>Insurance:</strong> {appointment.insuranceVerified ? '✓ Verified' : '⚠ Pending'}</p>
                                  </div>
                                </div>
                                <p className="text-sm mt-2"><strong>Reason:</strong> {appointment.reason}</p>
                              </div>
                            </div>
                            <div className="flex flex-col gap-2">
                              <div className="flex gap-1">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => toast.info(`Viewing details for ${appointment.patientName}`)}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => toast.info(`Editing appointment for ${appointment.patientName}`)}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => {
                                    if (window.confirm('Are you sure you want to cancel this appointment?')) {
                                      setAppointments(prev => prev.filter(a => a.id !== appointment.id));
                                      toast.success('Appointment cancelled');
                                    }
                                  }}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="calendar">
          <Card className="medical-card">
            <CardContent className="p-8 text-center">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Calendar View</h3>
              <p className="text-muted-foreground">Interactive calendar view coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patients">
          <Card className="medical-card">
            <CardContent className="p-8 text-center">
              <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Patient Queue</h3>
              <p className="text-muted-foreground">Patient queue management coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* New Appointment Dialog */}
      <Dialog open={showNewAppointment} onOpenChange={setShowNewAppointment}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule New Appointment</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleScheduleAppointment} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Patient</Label>
                <Select
                  value={newAppointment.patientId}
                  onValueChange={(value) => setNewAppointment(prev => ({ ...prev, patientId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName} - {patient.mrn}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Provider</Label>
                <Select
                  value={newAppointment.provider}
                  onValueChange={(value) => setNewAppointment(prev => ({ ...prev, provider: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Dr. Sarah Johnson">Dr. Sarah Johnson</SelectItem>
                    <SelectItem value="Dr. Michael Chen">Dr. Michael Chen</SelectItem>
                    <SelectItem value="Dr. Emily Rodriguez">Dr. Emily Rodriguez</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Appointment Type</Label>
                <Select
                  value={newAppointment.type}
                  onValueChange={(value) => setNewAppointment(prev => ({ ...prev, type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Consultation">Consultation</SelectItem>
                    <SelectItem value="Follow-up">Follow-up</SelectItem>
                    <SelectItem value="Annual Checkup">Annual Checkup</SelectItem>
                    <SelectItem value="Lab Results">Lab Results</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Duration</Label>
                <Select
                  value={newAppointment.duration.toString()}
                  onValueChange={(value) => setNewAppointment(prev => ({ ...prev, duration: parseInt(value) }))}
                >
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

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={newAppointment.date}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, date: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={newAppointment.time}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, time: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Reason for Visit</Label>
              <Input
                value={newAppointment.reason}
                onChange={(e) => setNewAppointment(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Brief description of visit reason"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Notes (Optional)</Label>
              <Textarea
                value={newAppointment.notes}
                onChange={(e) => setNewAppointment(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any additional notes..."
                rows={3}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setShowNewAppointment(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Schedule Appointment
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}