import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Calendar as CalendarComponent } from "./ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { 
  Calendar, 
  Clock, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  Edit,
  Trash2,
  Users,
  MapPin,
  Phone,
  Mail,
  CheckCircle,
  AlertTriangle,
  Timer
} from "lucide-react";
import { DashboardProps, Appointment } from '../types';
import { cardVariants } from '../utils/animations';
import { getStatusColor, formatTime, formatDate } from '../utils/helpers';
import { toast } from "sonner@2.0.3";

interface TimeSlot {
  time: string;
  available: boolean;
  appointments: Appointment[];
}

export function CalendarView({ user, patients, onNavigate, onBack }: DashboardProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [showAppointmentDetails, setShowAppointmentDetails] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'day' | 'week'>('month');
  
  const [newAppointment, setNewAppointment] = useState({
    patientId: '',
    provider: user?.name || `${user?.first_name} ${user?.last_name}` || 'Dr. Smith',
    type: '',
    date: '',
    time: '',
    duration: 30,
    reason: '',
    notes: '',
    location: 'Room 101'
  });

  // Generate time slots for day view
  const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const start = 8; // 8 AM
    const end = 18; // 6 PM
    
    for (let hour = start; hour < end; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const dayAppointments = appointments.filter(
          apt => (apt.appointment_date || apt.date) === selectedDate.toISOString().split('T')[0] && 
                 (apt.appointment_time || apt.startTime) === timeString
        );
        
        slots.push({
          time: timeString,
          available: dayAppointments.length === 0,
          appointments: dayAppointments
        });
      }
    }
    
    return slots;
  };

  useEffect(() => {
    // Mock appointments data - make it more dynamic based on selected date
    const mockAppointments: Appointment[] = [
      {
        id: 'A001',
        patient_id: 'P001',
        patientId: 'P001', // Legacy support
        patient_name: 'John Smith',
        patientName: 'John Smith', // Legacy support
        patient_phone: '(555) 123-4567',
        patientPhone: '(555) 123-4567', // Legacy support
        patient_email: 'john.smith@email.com',
        patientEmail: 'john.smith@email.com', // Legacy support
        provider: 'Dr. Sarah Johnson',
        type: 'Annual Checkup',
        appointment_date: selectedDate.toISOString().split('T')[0],
        date: selectedDate.toISOString().split('T')[0], // Legacy support
        appointment_time: '09:00',
        startTime: '09:00', // Legacy support
        end_time: '09:30',
        endTime: '09:30', // Legacy support
        duration: 30,
        status: 'confirmed',
        reason: 'Annual physical examination',
        insurance_verified: true,
        insuranceVerified: true, // Legacy support
        copay: 25,
        reminder: true,
        location: 'Room 101'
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
        reminder: true,
        location: 'Room 102'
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
        reminder: false,
        location: 'Room 103'
      }
    ];

    setAppointments(mockAppointments);
  }, [selectedDate]);

  const handleScheduleAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === newAppointment.patientId);
    if (!patient) {
      toast.error('Please select a patient');
      return;
    }

    const appointment: Appointment = {
      id: `A${Date.now()}`,
      patientId: newAppointment.patientId,
      patientName: `${patient.first_name} ${patient.last_name}`,
      patientPhone: patient.phone || '',
      patientEmail: patient.email || '',
      provider: newAppointment.provider,
      type: newAppointment.type,
      date: newAppointment.date,
      startTime: newAppointment.time,
      endTime: new Date(new Date(`${newAppointment.date}T${newAppointment.time}`).getTime() + newAppointment.duration * 60000)
        .toTimeString().slice(0, 5),
      duration: newAppointment.duration,
      status: 'scheduled',
      reason: newAppointment.reason,
      notes: newAppointment.notes,
      insuranceVerified: false,
      reminder: false,
      location: newAppointment.location
    };

    setAppointments(prev => [...prev, appointment]);
    setShowNewAppointment(false);
    setNewAppointment({
      patientId: '',
      provider: user?.name || `${user?.first_name} ${user?.last_name}` || 'Dr. Smith',
      type: '',
      date: '',
      time: '',
      duration: 30,
      reason: '',
      notes: '',
      location: 'Room 101'
    });
    toast.success('Appointment scheduled successfully!');
  };

  const handleTimeSlotClick = (timeSlot: TimeSlot) => {
    if (timeSlot.available) {
      setSelectedTime(timeSlot.time);
      setNewAppointment(prev => ({
        ...prev,
        date: selectedDate.toISOString().split('T')[0],
        time: timeSlot.time
      }));
      setShowNewAppointment(true);
    } else if (timeSlot.appointments.length > 0) {
      setSelectedAppointment(timeSlot.appointments[0]);
      setShowAppointmentDetails(true);
    }
  };

  const todayAppointments = appointments.filter(apt => apt.date === selectedDate.toISOString().split('T')[0]);
  const timeSlots = generateTimeSlots();

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(newDate);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h1 className="flex items-center gap-2">
            <Calendar className="w-6 h-6 text-cb-600" />
            Calendar & Scheduling
          </h1>
          <p className="text-muted-foreground">
            Manage appointments and view schedules
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setViewMode('month')} 
                  className={viewMode === 'month' ? 'bg-cb-100' : ''}>
            Month
          </Button>
          <Button variant="outline" onClick={() => setViewMode('day')}
                  className={viewMode === 'day' ? 'bg-cb-100' : ''}>
            Day
          </Button>
          <Button onClick={() => setShowNewAppointment(true)}>
            <Plus className="w-4 h-4 mr-2" />
            New Appointment
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { 
            title: "Today's Appointments", 
            value: todayAppointments.length, 
            icon: Calendar, 
            color: "blue",
            description: "Total scheduled" 
          },
          { 
            title: "Confirmed", 
            value: todayAppointments.filter(a => a.status === 'confirmed').length, 
            icon: CheckCircle, 
            color: "green",
            description: "Ready to proceed" 
          },
          { 
            title: "Pending", 
            value: todayAppointments.filter(a => a.status === 'scheduled').length, 
            icon: Timer, 
            color: "orange",
            description: "Awaiting confirmation" 
          },
          { 
            title: "Checked In", 
            value: todayAppointments.filter(a => a.status === 'checked-in').length, 
            icon: Users, 
            color: "purple",
            description: "Patients arrived" 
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
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar Picker */}
        <Card className="medical-card">
          <CardHeader className="medical-header">
            <CardTitle className="flex items-center justify-between">
              <span>Select Date</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => navigateDate('prev')}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => navigateDate('next')}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CalendarComponent
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              className="rounded-md border"
            />
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">Selected Date:</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(selectedDate.toISOString())}
              </p>
              <p className="text-sm">
                <Badge variant="outline">
                  {todayAppointments.length} appointment{todayAppointments.length !== 1 ? 's' : ''}
                </Badge>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Schedule View */}
        <div className="lg:col-span-3">
          {viewMode === 'day' ? (
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>
                  Daily Schedule - {formatDate(selectedDate.toISOString())}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-2 max-h-96 overflow-y-auto">
                  {timeSlots.map((slot) => (
                    <motion.div
                      key={slot.time}
                      whileHover={{ scale: 1.01 }}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        slot.available 
                          ? 'border-green-200 bg-green-50 hover:bg-green-100' 
                          : 'border-cb-200 bg-cb-50 hover:bg-cb-100'
                      }`}
                      onClick={() => handleTimeSlotClick(slot)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="text-sm font-medium min-w-[60px]">
                            {slot.time}
                          </div>
                          {slot.available ? (
                            <div className="flex items-center gap-2 text-green-600">
                              <CheckCircle className="w-4 h-4" />
                              <span className="text-sm">Available</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              {slot.appointments.map((apt) => (
                                <div key={apt.id} className="flex items-center gap-2">
                                  <Avatar className="w-6 h-6">
                                    <AvatarFallback className="text-xs bg-cb-100 text-cb-800">
                                      {apt.patientName.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-sm font-medium">{apt.patientName}</span>
                                  <Badge variant="outline" className={getStatusColor(apt.status)}>
                                    {apt.type}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {slot.available ? 'Click to schedule' : 'Click for details'}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>
                  Appointments for {formatDate(selectedDate.toISOString())}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <AnimatePresence>
                    {todayAppointments.length === 0 ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12"
                      >
                        <Calendar className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-medium mb-2">No appointments scheduled</h3>
                        <p className="text-muted-foreground mb-4">
                          Click "New Appointment" to schedule one
                        </p>
                        <Button onClick={() => setShowNewAppointment(true)}>
                          <Plus className="w-4 h-4 mr-2" />
                          Schedule Appointment
                        </Button>
                      </motion.div>
                    ) : (
                      todayAppointments.map((appointment, index) => (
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
                                    <p className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      {appointment.location}
                                    </p>
                                    <p className="flex items-center gap-1">
                                      <Phone className="w-3 h-3" />
                                      {appointment.patientPhone}
                                    </p>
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
                                  onClick={() => {
                                    setSelectedAppointment(appointment);
                                    setShowAppointmentDetails(true);
                                  }}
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
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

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
                        {patient.first_name} {patient.last_name} - {patient.id.substring(0, 8)}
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
                    <SelectItem value="Dr. David Smith">Dr. David Smith</SelectItem>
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
                    <SelectItem value="Emergency">Emergency</SelectItem>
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

            <div className="grid grid-cols-3 gap-4">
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
              <div className="space-y-2">
                <Label>Location</Label>
                <Select
                  value={newAppointment.location}
                  onValueChange={(value) => setNewAppointment(prev => ({ ...prev, location: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Room 101">Room 101</SelectItem>
                    <SelectItem value="Room 102">Room 102</SelectItem>
                    <SelectItem value="Room 103">Room 103</SelectItem>
                    <SelectItem value="Telehealth">Telehealth</SelectItem>
                  </SelectContent>
                </Select>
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

      {/* Appointment Details Dialog */}
      <Dialog open={showAppointmentDetails} onOpenChange={setShowAppointmentDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Appointment Details</DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="w-16 h-16">
                  <AvatarFallback className="bg-cb-100 text-cb-800 text-lg">
                    {selectedAppointment.patientName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold">{selectedAppointment.patientName}</h3>
                  <p className="text-muted-foreground">{selectedAppointment.type}</p>
                  <Badge className={getStatusColor(selectedAppointment.status)}>
                    {selectedAppointment.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Date & Time</Label>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(selectedAppointment.date)} at {selectedAppointment.startTime} - {selectedAppointment.endTime}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Provider</Label>
                    <p className="text-sm text-muted-foreground">{selectedAppointment.provider}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Location</Label>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {selectedAppointment.location}
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Contact</Label>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p className="flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {selectedAppointment.patientPhone}
                      </p>
                      <p className="flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {selectedAppointment.patientEmail}
                      </p>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Duration</Label>
                    <p className="text-sm text-muted-foreground">{selectedAppointment.duration} minutes</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Insurance</Label>
                    <p className="text-sm text-muted-foreground">
                      {selectedAppointment.insuranceVerified ? '✓ Verified' : '⚠ Pending Verification'}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Reason for Visit</Label>
                <p className="text-sm text-muted-foreground mt-1">{selectedAppointment.reason}</p>
              </div>

              {selectedAppointment.notes && (
                <div>
                  <Label className="text-sm font-medium">Notes</Label>
                  <p className="text-sm text-muted-foreground mt-1">{selectedAppointment.notes}</p>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowAppointmentDetails(false)}>
                  Close
                </Button>
                <Button onClick={() => toast.info('Edit functionality coming soon')}>
                  Edit Appointment
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}