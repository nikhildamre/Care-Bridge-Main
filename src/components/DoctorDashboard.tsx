import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { 
  Calendar,
  Users,
  FileText,
  Pill,
  TestTube,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Phone,
  Video,
  MessageSquare,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Stethoscope,
  Activity
} from "lucide-react";
import { UserProfile, Patient } from '../types';
import { SystemHealthStatus } from '../utils/systemHealth';

interface Appointment {
  id: string;
  patientName: string;
  patientId: string;
  time: string;
  duration: number;
  type: 'consultation' | 'follow-up' | 'emergency' | 'routine';
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  isUrgent?: boolean;
  notes?: string;
}

interface PatientAlert {
  id: string;
  patientName: string;
  patientId: string;
  type: 'lab-result' | 'vital-sign' | 'medication' | 'imaging';
  priority: 'high' | 'medium' | 'low';
  message: string;
  timestamp: string;
  isRead: boolean;
}

interface DoctorDashboardProps {
  user: UserProfile;
  patients: Patient[];
  selectedPatient: Patient | null;
  onNavigate: (view: string, data?: any) => void;
  onBack: (targetView?: string) => void;
  onPatientSelect: (patient: Patient | null) => void;
  systemStatus?: SystemHealthStatus | null;
}

export function DoctorDashboard({
  user,
  patients,
  selectedPatient,
  onNavigate,
  onBack,
  onPatientSelect,
  systemStatus
}: DoctorDashboardProps) {
  const doctorName = `${user.first_name} ${user.last_name}`;
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Mock data with realistic patient names from our sample data
  const todayAppointments: Appointment[] = [
    {
      id: '1',
      patientName: 'John Doe',
      patientId: '11111111-1111-1111-1111-111111111111',
      time: '09:00',
      duration: 30,
      type: 'consultation',
      status: 'completed',
      notes: 'Annual checkup'
    },
    {
      id: '2',
      patientName: 'Jane Smith',
      patientId: '22222222-2222-2222-2222-222222222222',
      time: '09:30',
      duration: 15,
      type: 'follow-up',
      status: 'in-progress',
      isUrgent: true,
      notes: 'Blood pressure follow-up'
    },
    {
      id: '3',
      patientName: 'Robert Johnson',
      patientId: '33333333-3333-3333-3333-333333333333',
      time: '10:00',
      duration: 30,
      type: 'consultation',
      status: 'scheduled',
      notes: 'Chest pain evaluation'
    },
    {
      id: '4',
      patientName: 'Maria Garcia',
      patientId: '44444444-4444-4444-4444-444444444444',
      time: '10:30',
      duration: 20,
      type: 'routine',
      status: 'scheduled',
      notes: 'Prescription renewal'
    },
    {
      id: '5',
      patientName: 'David Wilson',
      patientId: '55555555-5555-5555-5555-555555555555',
      time: '11:00',
      duration: 45,
      type: 'consultation',
      status: 'scheduled',
      notes: 'Diabetes management'
    }
  ];

  const patientAlerts: PatientAlert[] = [
    {
      id: '1',
      patientName: 'Jane Smith',
      patientId: '22222222-2222-2222-2222-222222222222',
      type: 'vital-sign',
      priority: 'high',
      message: 'Blood pressure elevated: 180/95 mmHg',
      timestamp: '2 min ago',
      isRead: false
    },
    {
      id: '2',
      patientName: 'John Doe',
      patientId: '11111111-1111-1111-1111-111111111111',
      type: 'lab-result',
      priority: 'medium',
      message: 'Cholesterol levels available for review',
      timestamp: '15 min ago',
      isRead: false
    },
    {
      id: '3',
      patientName: 'Robert Johnson',
      patientId: '33333333-3333-3333-3333-333333333333',
      type: 'imaging',
      priority: 'medium',
      message: 'Chest X-ray results ready',
      timestamp: '1 hour ago',
      isRead: true
    }
  ];

  const weeklyStats = {
    totalPatients: patients.length || 5,
    completedAppointments: todayAppointments.filter(a => a.status === 'completed').length,
    pendingReviews: 8,
    prescriptionsWritten: 23,
    averageRating: 4.8
  };

  const getAppointmentStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'status-completed';
      case 'in-progress': return 'status-urgent';
      case 'cancelled': return 'bg-gray-100 text-gray-600 border-gray-200';
      default: return 'status-routine';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'lab-result': return <TestTube className="w-4 h-4" />;
      case 'vital-sign': return <Activity className="w-4 h-4" />;
      case 'medication': return <Pill className="w-4 h-4" />;
      case 'imaging': return <FileText className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getAlertColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'status-critical';
      case 'medium': return 'status-urgent';
      default: return 'status-routine';
    }
  };

  const handlePatientClick = (patientId: string) => {
    // Find patient in our sample data or patients array
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      onPatientSelect(patient);
      onNavigate('patients', patient);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Good morning, {doctorName}</h1>
          <p className="text-muted-foreground">
            You have {todayAppointments.filter(a => a.status === 'scheduled').length} appointments scheduled today
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => onNavigate('patients')}>
            <Plus className="w-4 h-4 mr-2" />
            New Encounter
          </Button>
          <Button variant="outline" onClick={() => onNavigate('prescriptions')}>
            <Pill className="w-4 h-4 mr-2" />
            Prescription
          </Button>
          <Button variant="outline" onClick={() => onNavigate('calendar')}>
            <Calendar className="w-4 h-4 mr-2" />
            Schedule
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-cb-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-cb-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold">{weeklyStats.totalPatients}</p>
                <p className="text-xs text-muted-foreground">Patients</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{weeklyStats.completedAppointments}</p>
                <p className="text-xs text-muted-foreground">Appointments</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{weeklyStats.pendingReviews}</p>
                <p className="text-xs text-muted-foreground">Reviews</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Pill className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold">{weeklyStats.prescriptionsWritten}</p>
                <p className="text-xs text-muted-foreground">Prescriptions</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Rating</p>
                <p className="text-2xl font-bold">{weeklyStats.averageRating}</p>
                <p className="text-xs text-muted-foreground">Average</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-cb-600" />
                  Today's Schedule
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => onNavigate('calendar')}>
                    <Filter className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Search className="w-4 h-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-0">
                {todayAppointments.map((appointment, index) => (
                  <div 
                    key={appointment.id}
                    className={`p-4 border-b border-border last:border-b-0 hover:bg-muted/30 cursor-pointer transition-colors ${
                      appointment.status === 'in-progress' ? 'bg-cb-50/50 dark:bg-cb-900/10' : ''
                    }`}
                    onClick={() => handlePatientClick(appointment.patientId)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center min-w-[60px]">
                        <div className="font-medium">{appointment.time}</div>
                        <div className="text-xs text-muted-foreground">{appointment.duration}min</div>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{appointment.patientName}</h4>
                          {appointment.isUrgent && (
                            <Badge variant="destructive" className="text-xs">Urgent</Badge>
                          )}
                          <Badge variant="outline" className={getAppointmentStatusColor(appointment.status)}>
                            {appointment.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{appointment.notes}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-muted-foreground capitalize">
                            {appointment.type}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ID: {appointment.patientId.substring(0, 8)}...
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {appointment.status === 'scheduled' && (
                          <>
                            <Button variant="ghost" size="sm">
                              <Video className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Phone className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Patient Alerts & Quick Actions */}
        <div className="space-y-4">
          {/* Patient Alerts */}
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  Patient Alerts
                </div>
                <Badge variant="destructive" className="text-xs">
                  {patientAlerts.filter(a => !a.isRead).length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-0">
                {patientAlerts.map((alert) => (
                  <div 
                    key={alert.id}
                    className={`p-3 border-b border-border last:border-b-0 cursor-pointer transition-colors hover:bg-muted/30 ${
                      !alert.isRead ? 'bg-orange-50/50 dark:bg-orange-900/10' : ''
                    }`}
                    onClick={() => handlePatientClick(alert.patientId)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getAlertColor(alert.priority)}`}>
                        {getAlertIcon(alert.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm truncate">{alert.patientName}</span>
                          {!alert.isRead && (
                            <div className="w-2 h-2 bg-orange-500 rounded-full" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {alert.message}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {alert.timestamp}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-cb-600" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start" onClick={() => onNavigate('patients')}>
                <Plus className="w-4 h-4 mr-2" />
                New Patient Encounter
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => onNavigate('prescriptions')}>
                <Pill className="w-4 h-4 mr-2" />
                Write Prescription
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => onNavigate('lab-results')}>
                <TestTube className="w-4 h-4 mr-2" />
                Order Lab Tests
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => onNavigate('lab-results')}>
                <FileText className="w-4 h-4 mr-2" />
                View Lab Results
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => onNavigate('messages')}>
                <MessageSquare className="w-4 h-4 mr-2" />
                Message Patient
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => onNavigate('calendar')}>
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Follow-up
              </Button>
            </CardContent>
          </Card>

          {/* Current Status */}
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-cb-600" />
                Current Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Daily Progress</span>
                  <span>{todayAppointments.filter(a => a.status === 'completed').length}/{todayAppointments.length} appointments</span>
                </div>
                <Progress value={(todayAppointments.filter(a => a.status === 'completed').length / todayAppointments.length) * 100} className="h-2" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Pending Reviews</span>
                  <span>{weeklyStats.pendingReviews} items</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  3 lab results, 5 imaging reports
                </div>
              </div>
              <div className="pt-2 border-t border-border">
                <div className="text-sm font-medium mb-1">Next Patient</div>
                <div className="text-sm text-muted-foreground">
                  {todayAppointments.find(a => a.status === 'scheduled')?.patientName || 'No upcoming appointments'} - {todayAppointments.find(a => a.status === 'scheduled')?.time || 'N/A'}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}