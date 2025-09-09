import { useState, useEffect } from 'react';
import { nurseApi } from '../utils/api/nurseApi';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { 
  Users,
  Heart,
  AlertTriangle,
  Pill,
  Plus,
  FileText,
  Clock,
  Activity,
  Thermometer,
  Weight,
  Ruler,
  Stethoscope,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Timer,
  Syringe,
  Clipboard,
  BellRing,
  TrendingUp,
  TrendingDown
} from "lucide-react";

interface VitalSign {
  id: string;
  patientId: string;
  patientName: string;
  type: 'blood_pressure' | 'heart_rate' | 'temperature' | 'weight' | 'height' | 'oxygen_saturation';
  value: string | number;
  unit: string;
  recordedAt: string;
  recordedBy: string;
  status: 'normal' | 'abnormal' | 'critical';
  notes?: string;
}

interface MedicationAdministration {
  id: string;
  patientId: string;
  patientName: string;
  medication: string;
  dosage: string;
  route: string;
  scheduledTime: string;
  administeredTime?: string;
  status: 'pending' | 'administered' | 'missed' | 'refused';
  administeredBy?: string;
  notes?: string;
}

interface CareTask {
  id: string;
  patientId: string;
  patientName: string;
  task: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  dueTime: string;
  estimatedDuration: number;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  assignedTo: string;
  notes?: string;
}

interface NurseDashboardProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, patient?: any) => void;
  onBack: () => void;
}

export function NurseDashboard({ user, patients, onNavigate, onBack }: NurseDashboardProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [vitalsToday, setVitalsToday] = useState<VitalSign[]>([]);
  const [medicationsToday, setMedicationsToday] = useState<MedicationAdministration[]>([]);
  const [careTasksToday, setCareTasks] = useState<CareTask[]>([]);
  const [newVital, setNewVital] = useState({
    patientId: '',
    type: '',
    value: '',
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

  const statsCardVariants = {
    hover: { scale: 1.02, y: -2 },
    tap: { scale: 0.98 }
  };

  // Initialize nurse data from API
  useEffect(() => {
    const initializeNurseData = async () => {
      try {
        // Load dashboard summary
        const summaryResult = await nurseApi.dashboard.getDashboardSummary();
        if (summaryResult.success && summaryResult.data) {
          console.log('Nurse dashboard summary loaded:', summaryResult.data.summary);
        }

        // Load pending medications
        const medicationsResult = await nurseApi.medications.getPendingMedications();
        if (medicationsResult.success && medicationsResult.data) {
          setMedicationsToday(medicationsResult.data.medications);
        }

        // Load alerts
        const alertsResult = await nurseApi.alerts.getAlerts({ status: 'active' });
        if (alertsResult.success && alertsResult.data) {
          console.log('Active alerts loaded:', alertsResult.data.alerts.length);
        }

        // Load care tasks
        const tasksResult = await nurseApi.tasks.getTasks({ status: 'pending' });
        if (tasksResult.success && tasksResult.data) {
          setCareTasks(tasksResult.data.tasks);
        }

        // Load recent vitals
        const vitalsResult = await nurseApi.vitals.getVitals();
        if (vitalsResult.success && vitalsResult.data) {
          setVitalsToday(vitalsResult.data.vitals);
        }

      } catch (error) {
        console.error('Failed to load nurse data:', error);
        // Fall back to mock data
        loadMockData();
      }
    };

    const loadMockData = () => {
      const mockVitals: VitalSign[] = [
      {
        id: 'V001',
        patientId: 'P001',
        patientName: 'John Smith',
        type: 'blood_pressure',
        value: '130/85',
        unit: 'mmHg',
        recordedAt: '2024-01-26T08:30:00Z',
        recordedBy: user.profile?.firstName || 'Nurse',
        status: 'abnormal',
        notes: 'Patient reports feeling dizzy'
      },
      {
        id: 'V002',
        patientId: 'P002',
        patientName: 'Maria Garcia',
        type: 'temperature',
        value: 99.2,
        unit: '°F',
        recordedAt: '2024-01-26T09:15:00Z',
        recordedBy: user.profile?.firstName || 'Nurse',
        status: 'abnormal',
        notes: 'Slight fever, monitoring'
      },
      {
        id: 'V003',
        patientId: 'P003',
        patientName: 'David Wilson',
        type: 'heart_rate',
        value: 68,
        unit: 'bpm',
        recordedAt: '2024-01-26T10:00:00Z',
        recordedBy: user.profile?.firstName || 'Nurse',
        status: 'normal'
      }
    ];

    const mockMedications: MedicationAdministration[] = [
      {
        id: 'M001',
        patientId: 'P001',
        patientName: 'John Smith',
        medication: 'Lisinopril',
        dosage: '10mg',
        route: 'Oral',
        scheduledTime: '2024-01-26T09:00:00Z',
        status: 'administered',
        administeredTime: '2024-01-26T09:05:00Z',
        administeredBy: user.profile?.firstName || 'Nurse'
      },
      {
        id: 'M002',
        patientId: 'P002',
        patientName: 'Maria Garcia',
        medication: 'Albuterol',
        dosage: '2 puffs',
        route: 'Inhaled',
        scheduledTime: '2024-01-26T10:00:00Z',
        status: 'pending'
      },
      {
        id: 'M003',
        patientId: 'P001',
        patientName: 'John Smith',
        medication: 'Metformin',
        dosage: '500mg',
        route: 'Oral',
        scheduledTime: '2024-01-26T12:00:00Z',
        status: 'pending'
      }
    ];

    const mockCareTasks: CareTask[] = [
      {
        id: 'T001',
        patientId: 'P002',
        patientName: 'Maria Garcia',
        task: 'Wound dressing change',
        priority: 'high',
        dueTime: '2024-01-26T11:00:00Z',
        estimatedDuration: 30,
        status: 'pending',
        assignedTo: user.profile?.firstName || 'Nurse',
        notes: 'Check for signs of infection'
      },
      {
        id: 'T002',
        patientId: 'P003',
        patientName: 'David Wilson',
        task: 'Patient education - anxiety management',
        priority: 'medium',
        dueTime: '2024-01-26T14:00:00Z',
        estimatedDuration: 45,
        status: 'pending',
        assignedTo: user.profile?.firstName || 'Nurse'
      },
      {
        id: 'T003',
        patientId: 'P001',
        patientName: 'John Smith',
        task: 'Dietary consultation',
        priority: 'medium',
        dueTime: '2024-01-26T15:30:00Z',
        estimatedDuration: 30,
        status: 'completed',
        assignedTo: user.profile?.firstName || 'Nurse'
      }
    ];

      setVitalsToday(mockVitals);
      setMedicationsToday(mockMedications);
      setCareTasks(mockCareTasks);
    };

    // Try API first, fallback to mock data
    initializeNurseData();
  }, [user]);

  const assignedPatients = patients.filter(p => p.status !== 'discharged').slice(0, 8);
  const criticalPatients = patients.filter(p => p.status === 'critical');
  const pendingMedications = medicationsToday.filter(m => m.status === 'pending');
  const pendingTasks = careTasksToday.filter(t => t.status === 'pending');
  const overdueItems = [...pendingMedications, ...pendingTasks].filter(item => {
    const dueTime = new Date(item.scheduledTime || item.dueTime);
    return dueTime < new Date();
  });

  const getVitalIcon = (type: string) => {
    switch (type) {
      case 'blood_pressure': return <Stethoscope className="w-4 h-4" />;
      case 'heart_rate': return <Heart className="w-4 h-4" />;
      case 'temperature': return <Thermometer className="w-4 h-4" />;
      case 'weight': return <Weight className="w-4 h-4" />;
      case 'height': return <Ruler className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'status-critical';
      case 'abnormal': case 'overdue': return 'status-urgent';
      case 'pending': return 'status-routine';
      case 'normal': case 'completed': case 'administered': return 'status-completed';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'status-critical';
      case 'high': return 'status-urgent';
      case 'medium': return 'status-routine';
      case 'low': return 'status-completed';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const handleVitalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === newVital.patientId);
    if (!patient) return;

    try {
      const result = await nurseApi.vitals.recordVital({
        patient_id: newVital.patientId,
        vital_type: newVital.type,
        value: newVital.value,
        unit: getVitalUnit(newVital.type),
        status: 'normal', // Would be calculated based on value
        notes: newVital.notes
      });

      if (result.success) {
        const vital: VitalSign = {
          id: `V${Date.now()}`,
          patientId: newVital.patientId,
          patientName: `${patient.firstName} ${patient.lastName}`,
          type: newVital.type as any,
          value: newVital.value,
          unit: getVitalUnit(newVital.type),
          recordedAt: new Date().toISOString(),
          recordedBy: user.profile?.firstName || 'Nurse',
          status: 'normal',
          notes: newVital.notes
        };

        setVitalsToday(prev => [vital, ...prev]);
        setNewVital({ patientId: '', type: '', value: '', notes: '' });
      } else {
        console.error('Failed to record vital:', result.error);
      }
    } catch (error) {
      console.error('Error recording vital:', error);
      // Fall back to local recording
      const vital: VitalSign = {
        id: `V${Date.now()}`,
        patientId: newVital.patientId,
        patientName: `${patient.firstName} ${patient.lastName}`,
        type: newVital.type as any,
        value: newVital.value,
        unit: getVitalUnit(newVital.type),
        recordedAt: new Date().toISOString(),
        recordedBy: user.profile?.firstName || 'Nurse',
        status: 'normal',
        notes: newVital.notes
      };

      setVitalsToday(prev => [vital, ...prev]);
      setNewVital({ patientId: '', type: '', value: '', notes: '' });
    }
  };

  const getVitalUnit = (type: string) => {
    switch (type) {
      case 'blood_pressure': return 'mmHg';
      case 'heart_rate': return 'bpm';
      case 'temperature': return '°F';
      case 'weight': return 'lbs';
      case 'height': return 'in';
      case 'oxygen_saturation': return '%';
      default: return '';
    }
  };

  const administerMedication = async (medicationId: string) => {
    try {
      // Find the medication to get patient ID
      const medication = medicationsToday.find(med => med.id === medicationId);
      if (!medication) return;

      // Call API to administer medication
      const result = await nurseApi.medications.administerMedication({
        medication_id: medicationId,
        patient_id: medication.patientId,
        administered_time: new Date().toISOString(),
        notes: ''
      });

      if (result.success) {
        // Update local state
        setMedicationsToday(prev => 
          prev.map(med => 
            med.id === medicationId 
              ? { 
                  ...med, 
                  status: 'administered', 
                  administeredTime: new Date().toISOString(),
                  administeredBy: user.profile?.firstName || 'Nurse'
                }
              : med
          )
        );
      } else {
        console.error('Failed to administer medication:', result.error);
      }
    } catch (error) {
      console.error('Error administering medication:', error);
      // Fall back to local state update
      setMedicationsToday(prev => 
        prev.map(med => 
          med.id === medicationId 
            ? { 
                ...med, 
                status: 'administered', 
                administeredTime: new Date().toISOString(),
                administeredBy: user.profile?.firstName || 'Nurse'
              }
            : med
        )
      );
    }
  };

  const completeTask = async (taskId: string) => {
    try {
      const result = await nurseApi.tasks.completeTask(taskId, 'Task completed by nurse');
      
      if (result.success) {
        setCareTasks(prev => 
          prev.map(task => 
            task.id === taskId 
              ? { ...task, status: 'completed' }
              : task
          )
        );
      } else {
        console.error('Failed to complete task:', result.error);
      }
    } catch (error) {
      console.error('Error completing task:', error);
      // Fall back to local state update
      setCareTasks(prev => 
        prev.map(task => 
          task.id === taskId 
            ? { ...task, status: 'completed' }
            : task
        )
      );
    }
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
          <h1>Nurse Dashboard</h1>
          <p className="text-muted-foreground">
            Patient care and nursing activities for {user.profile?.firstName || 'Nurse'}
          </p>
        </div>
        <div className="flex gap-2">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Quick Assessment
            </Button>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button variant="outline">
              <FileText className="w-4 h-4 mr-2" />
              Nursing Notes
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Assigned Patients",
            value: assignedPatients.length,
            icon: Users,
            color: "blue",
            trend: "+2 today"
          },
          {
            title: "Critical Alerts",
            value: criticalPatients.length + overdueItems.length,
            icon: AlertTriangle,
            color: "red",
            trend: overdueItems.length > 0 ? `${overdueItems.length} overdue` : "All current"
          },
          {
            title: "Medications Due",
            value: pendingMedications.length,
            icon: Pill,
            color: "purple",
            trend: "Next: 12:00 PM"
          },
          {
            title: "Tasks Pending",
            value: pendingTasks.length,
            icon: Clipboard,
            color: "green",
            trend: `${careTasksToday.filter(t => t.status === 'completed').length} completed`
          }
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            custom={index}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            whileHover="hover"
            whileTap="tap"
          >
            <motion.div variants={statsCardVariants}>
              <Card className="medical-card">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                      <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.trend}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="vitals">Vitals</TabsTrigger>
          <TabsTrigger value="medications">Medications</TabsTrigger>
          <TabsTrigger value="tasks">Care Tasks</TabsTrigger>
          <TabsTrigger value="patients">My Patients</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Today's Schedule */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-cb-600" />
                    Today's Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {pendingMedications.slice(0, 3).map((med) => (
                      <div key={med.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Pill className="w-4 h-4 text-purple-600" />
                          <div>
                            <p className="font-medium">{med.medication}</p>
                            <p className="text-sm text-muted-foreground">
                              {med.patientName} • {med.dosage}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="status-routine">
                          {new Date(med.scheduledTime).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </Badge>
                      </div>
                    ))}
                    {pendingTasks.slice(0, 2).map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Clipboard className="w-4 h-4 text-blue-600" />
                          <div>
                            <p className="font-medium">{task.task}</p>
                            <p className="text-sm text-muted-foreground">
                              {task.patientName} • {task.estimatedDuration}min
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className={getPriorityColor(task.priority)}>
                          {task.priority}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Vitals */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-cb-600" />
                    Recent Vitals
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {vitalsToday.slice(0, 4).map((vital) => (
                      <div key={vital.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          {getVitalIcon(vital.type)}
                          <div>
                            <p className="font-medium">{vital.patientName}</p>
                            <p className="text-sm text-muted-foreground">
                              {vital.type.replace('_', ' ')} • {vital.value} {vital.unit}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className={getStatusColor(vital.status)}>
                            {vital.status}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(vital.recordedAt).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Critical Alerts */}
          <AnimatePresence>
            {criticalPatients.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="medical-card border-red-200 bg-red-50/50 dark:bg-red-900/10">
                  <CardHeader className="medical-header bg-red-100 dark:bg-red-900/20">
                    <CardTitle className="flex items-center gap-2 text-red-800 dark:text-red-300">
                      <AlertTriangle className="w-5 h-5" />
                      Critical Patient Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {criticalPatients.map((patient) => (
                      <motion.div
                        key={patient.id}
                        whileHover={{ scale: 1.02 }}
                        className="p-4 bg-white dark:bg-gray-800 border border-red-200 rounded-lg cursor-pointer"
                        onClick={() => onNavigate('patient-details', patient)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage src={patient.avatar} />
                              <AvatarFallback className="bg-red-100 text-red-800">
                                {patient.firstName[0]}{patient.lastName[0]}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{patient.firstName} {patient.lastName}</p>
                              <p className="text-sm text-muted-foreground">MRN: {patient.mrn}</p>
                              <p className="text-sm text-red-600">
                                {patient.conditions?.join(', ') || 'Critical condition'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className="status-critical">Critical</Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              Last vitals: {patient.vitals?.lastUpdated ? 
                                new Date(patient.vitals.lastUpdated).toLocaleTimeString([], { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                }) : 'N/A'
                              }
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </TabsContent>

        <TabsContent value="vitals" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Add New Vital */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="w-5 h-5 text-cb-600" />
                    Record Vitals
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleVitalSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="patient">Patient</Label>
                      <Select
                        value={newVital.patientId}
                        onValueChange={(value) => setNewVital(prev => ({ ...prev, patientId: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select patient" />
                        </SelectTrigger>
                        <SelectContent>
                          {assignedPatients.map((patient) => (
                            <SelectItem key={patient.id} value={patient.id}>
                              {patient.firstName} {patient.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="type">Vital Type</Label>
                      <Select
                        value={newVital.type}
                        onValueChange={(value) => setNewVital(prev => ({ ...prev, type: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select vital type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="blood_pressure">Blood Pressure</SelectItem>
                          <SelectItem value="heart_rate">Heart Rate</SelectItem>
                          <SelectItem value="temperature">Temperature</SelectItem>
                          <SelectItem value="weight">Weight</SelectItem>
                          <SelectItem value="height">Height</SelectItem>
                          <SelectItem value="oxygen_saturation">Oxygen Saturation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="value">Value</Label>
                      <Input
                        id="value"
                        value={newVital.value}
                        onChange={(e) => setNewVital(prev => ({ ...prev, value: e.target.value }))}
                        placeholder="Enter measurement"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notes">Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        value={newVital.notes}
                        onChange={(e) => setNewVital(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Any observations..."
                        rows={3}
                      />
                    </div>

                    <Button type="submit" className="w-full">
                      Record Vital
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>

            {/* Vitals History */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="medical-card">
                  <CardHeader className="medical-header">
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-cb-600" />
                      Today's Vitals
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {vitalsToday.map((vital, index) => (
                        <motion.div
                          key={vital.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-muted rounded-lg">
                                {getVitalIcon(vital.type)}
                              </div>
                              <div>
                                <p className="font-medium">{vital.patientName}</p>
                                <p className="text-sm text-muted-foreground">
                                  {vital.type.replace('_', ' ')} • {vital.value} {vital.unit}
                                </p>
                                {vital.notes && (
                                  <p className="text-sm text-muted-foreground italic">
                                    {vital.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className={getStatusColor(vital.status)}>
                                {vital.status}
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(vital.recordedAt).toLocaleString()}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                by {vital.recordedBy}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="medications" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Pill className="w-5 h-5 text-cb-600" />
                  Medication Administration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {medicationsToday.map((medication, index) => (
                    <motion.div
                      key={medication.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <Pill className="w-4 h-4 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-medium">{medication.medication}</p>
                            <p className="text-sm text-muted-foreground">
                              {medication.patientName} • {medication.dosage} • {medication.route}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Scheduled: {new Date(medication.scheduledTime).toLocaleString()}
                            </p>
                            {medication.administeredTime && (
                              <p className="text-sm text-green-600">
                                Administered: {new Date(medication.administeredTime).toLocaleString()} by {medication.administeredBy}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={getStatusColor(medication.status)}>
                            {medication.status}
                          </Badge>
                          {medication.status === 'pending' && (
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Button
                                size="sm"
                                onClick={() => administerMedication(medication.id)}
                              >
                                <Syringe className="w-4 h-4 mr-2" />
                                Administer
                              </Button>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Clipboard className="w-5 h-5 text-cb-600" />
                  Care Tasks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {careTasksToday.map((task, index) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Clipboard className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">{task.task}</p>
                            <p className="text-sm text-muted-foreground">
                              {task.patientName} • {task.estimatedDuration} minutes
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Due: {new Date(task.dueTime).toLocaleString()}
                            </p>
                            {task.notes && (
                              <p className="text-sm text-muted-foreground italic">
                                {task.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={getPriorityColor(task.priority)}>
                            {task.priority}
                          </Badge>
                          <Badge variant="outline" className={getStatusColor(task.status)}>
                            {task.status}
                          </Badge>
                          {task.status === 'pending' && (
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => completeTask(task.id)}
                              >
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                Complete
                              </Button>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="patients" className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-cb-600" />
                  My Assigned Patients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {assignedPatients.map((patient, index) => (
                    <motion.div
                      key={patient.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      className="p-4 border border-border rounded-lg cursor-pointer hover:shadow-md transition-all"
                      onClick={() => onNavigate('patient-details', patient)}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar>
                          <AvatarImage src={patient.avatar} />
                          <AvatarFallback className="bg-cb-100 text-cb-800">
                            {patient.firstName[0]}{patient.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{patient.firstName} {patient.lastName}</p>
                          <p className="text-sm text-muted-foreground">MRN: {patient.mrn}</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Status</span>
                          <Badge variant="outline" className={getStatusColor(patient.status)}>
                            {patient.status}
                          </Badge>
                        </div>
                        {patient.vitals && (
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Last Vitals</span>
                            <span className="text-sm">
                              {new Date(patient.vitals.lastUpdated || '').toLocaleDateString()}
                            </span>
                          </div>
                        )}
                        {patient.conditions && patient.conditions.length > 0 && (
                          <div>
                            <span className="text-sm text-muted-foreground">Conditions:</span>
                            <p className="text-sm mt-1">{patient.conditions.slice(0, 2).join(', ')}</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}