import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { 
  Heart,
  Activity,
  Thermometer,
  Gauge,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  Save,
  ArrowLeft,
  Plus,
  Edit,
  Users,
  Eye
} from "lucide-react";
import { UserProfile, Patient } from '../types';
import { toast } from "sonner@2.0.3";

interface VitalReading {
  id: string;
  patientId: string;
  patientName: string;
  timestamp: string;
  recordedBy: string;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  temperature?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  height?: number;
  weight?: number;
  bmi?: number;
  notes?: string;
  flags: VitalFlag[];
}

interface VitalFlag {
  type: 'critical' | 'warning' | 'normal';
  parameter: string;
  message: string;
}

interface VitalsMonitoringProps {
  user: UserProfile;
  patients: Patient[];
  selectedPatient: Patient | null;
  onNavigate: (view: string, data?: any) => void;
  onBack: (targetView?: string) => void;
  onPatientSelect: (patient: Patient | null) => void;
}

const NORMAL_RANGES = {
  bloodPressureSystolic: { min: 90, max: 140 },
  bloodPressureDiastolic: { min: 60, max: 90 },
  heartRate: { min: 60, max: 100 },
  temperature: { min: 36.1, max: 37.2 },
  respiratoryRate: { min: 12, max: 20 },
  oxygenSaturation: { min: 95, max: 100 }
};

export function VitalsMonitoring({
  user,
  patients,
  selectedPatient,
  onNavigate,
  onBack,
  onPatientSelect
}: VitalsMonitoringProps) {
  const [currentPatient, setCurrentPatient] = useState(selectedPatient);
  const [vitalsHistory, setVitalsHistory] = useState<VitalReading[]>([]);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingReading, setEditingReading] = useState<VitalReading | null>(null);
  const [newVitals, setNewVitals] = useState({
    bloodPressureSystolic: '',
    bloodPressureDiastolic: '',
    heartRate: '',
    temperature: '',
    respiratoryRate: '',
    oxygenSaturation: '',
    height: '',
    weight: '',
    notes: ''
  });

  useEffect(() => {
    if (currentPatient) {
      // Mock vitals history
      const mockHistory: VitalReading[] = [
        {
          id: '1',
          patientId: currentPatient.id,
          patientName: `${currentPatient.first_name} ${currentPatient.last_name}`,
          timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
          recordedBy: 'Nurse Johnson',
          bloodPressureSystolic: 145,
          bloodPressureDiastolic: 95,
          heartRate: 78,
          temperature: 36.8,
          respiratoryRate: 16,
          oxygenSaturation: 98,
          height: 175,
          weight: 80,
          bmi: 26.1,
          notes: 'Patient reports feeling well',
          flags: [
            {
              type: 'warning',
              parameter: 'Blood Pressure',
              message: 'Elevated blood pressure - monitor closely'
            }
          ]
        },
        {
          id: '2',
          patientId: currentPatient.id,
          patientName: `${currentPatient.first_name} ${currentPatient.last_name}`,
          timestamp: new Date(Date.now() - 4 * 60 * 60000).toISOString(),
          recordedBy: 'Dr. Smith',
          bloodPressureSystolic: 135,
          bloodPressureDiastolic: 85,
          heartRate: 72,
          temperature: 37.0,
          respiratoryRate: 18,
          oxygenSaturation: 99,
          notes: 'Post-medication check',
          flags: []
        },
        {
          id: '3',
          patientId: currentPatient.id,
          patientName: `${currentPatient.first_name} ${currentPatient.last_name}`,
          timestamp: new Date(Date.now() - 8 * 60 * 60000).toISOString(),
          recordedBy: 'Nurse Williams',
          bloodPressureSystolic: 150,
          bloodPressureDiastolic: 98,
          heartRate: 85,
          temperature: 36.5,
          respiratoryRate: 20,
          oxygenSaturation: 97,
          notes: 'Initial assessment',
          flags: [
            {
              type: 'critical',
              parameter: 'Blood Pressure',
              message: 'Hypertensive - requires immediate attention'
            }
          ]
        }
      ];
      setVitalsHistory(mockHistory);
    }
  }, [currentPatient]);

  const analyzeVitals = (vitals: any): VitalFlag[] => {
    const flags: VitalFlag[] = [];

    Object.entries(NORMAL_RANGES).forEach(([param, range]) => {
      const value = parseFloat(vitals[param]);
      if (value && !isNaN(value)) {
        if (value < range.min || value > range.max) {
          const severity = 
            (param === 'bloodPressureSystolic' && (value > 160 || value < 80)) ||
            (param === 'bloodPressureDiastolic' && (value > 100 || value < 50)) ||
            (param === 'heartRate' && (value > 120 || value < 50)) ||
            (param === 'temperature' && (value > 38.5 || value < 35.0)) ||
            (param === 'oxygenSaturation' && value < 90)
            ? 'critical' : 'warning';

          flags.push({
            type: severity,
            parameter: param.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
            message: `${param.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: ${value} - ${value < range.min ? 'Below' : 'Above'} normal range`
          });
        }
      }
    });

    return flags;
  };

  const calculateBMI = (height: string, weight: string) => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (h && w && !isNaN(h) && !isNaN(w)) {
      const heightInMeters = h / 100;
      return (w / (heightInMeters * heightInMeters)).toFixed(1);
    }
    return '';
  };

  const resetVitalsForm = () => {
    setNewVitals({
      bloodPressureSystolic: '',
      bloodPressureDiastolic: '',
      heartRate: '',
      temperature: '',
      respiratoryRate: '',
      oxygenSaturation: '',
      height: '',
      weight: '',
      notes: ''
    });
  };

  const saveVitals = () => {
    if (!currentPatient) return;

    const bmi = calculateBMI(newVitals.height, newVitals.weight);
    
    const vitalReading: VitalReading = {
      id: Date.now().toString(),
      patientId: currentPatient.id,
      patientName: `${currentPatient.first_name} ${currentPatient.last_name}`,
      timestamp: new Date().toISOString(),
      recordedBy: `${user.first_name} ${user.last_name}`,
      bloodPressureSystolic: newVitals.bloodPressureSystolic ? parseFloat(newVitals.bloodPressureSystolic) : undefined,
      bloodPressureDiastolic: newVitals.bloodPressureDiastolic ? parseFloat(newVitals.bloodPressureDiastolic) : undefined,
      heartRate: newVitals.heartRate ? parseFloat(newVitals.heartRate) : undefined,
      temperature: newVitals.temperature ? parseFloat(newVitals.temperature) : undefined,
      respiratoryRate: newVitals.respiratoryRate ? parseFloat(newVitals.respiratoryRate) : undefined,
      oxygenSaturation: newVitals.oxygenSaturation ? parseFloat(newVitals.oxygenSaturation) : undefined,
      height: newVitals.height ? parseFloat(newVitals.height) : undefined,
      weight: newVitals.weight ? parseFloat(newVitals.weight) : undefined,
      bmi: bmi ? parseFloat(bmi) : undefined,
      notes: newVitals.notes,
      flags: analyzeVitals(newVitals)
    };

    setVitalsHistory([vitalReading, ...vitalsHistory]);
    resetVitalsForm();
    setShowRecordModal(false);
    toast.success('Vital signs recorded successfully');
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleString();
  };

  const renderVitalCard = (title: string, value: number | undefined, unit: string, icon: any, isAbnormal: boolean) => {
    return (
      <Card className={`medical-card transition-all duration-200 ${isAbnormal ? 'border-orange-300 bg-orange-50/50 dark:border-orange-700 dark:bg-orange-900/20' : 'hover:shadow-md'}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-background/60 border border-border/50">
              {icon}
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground mb-1">{title}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold">
                  {value !== undefined ? value : '--'}
                </span>
                <span className="text-sm text-muted-foreground">{unit}</span>
              </div>
            </div>
          </div>
          
          {isAbnormal && (
            <div className="flex items-center gap-2 mt-3 p-2 rounded-md bg-orange-100/50 dark:bg-orange-900/30">
              <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              <span className="text-xs text-orange-700 dark:text-orange-300 font-medium">Abnormal Reading</span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const latestReading = vitalsHistory[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => onBack()} className="p-2">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="flex items-center gap-3">
                  <Activity className="w-7 h-7 text-primary" />
                  <span>Vitals Monitoring</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Monitor and record patient vital signs with real-time analysis
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {!currentPatient ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="medical-card">
              <CardContent className="text-center py-16">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Select Patient</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Choose a patient from your patient list to begin monitoring and recording vital signs
                </p>
                <div className="flex gap-3 justify-center">
                  <Button onClick={() => onNavigate('patients')} size="lg">
                    <Users className="w-4 h-4 mr-2" />
                    View Patients
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <>
            {/* Patient Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="medical-card">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center text-white font-semibold text-lg">
                        {currentPatient.first_name[0]}{currentPatient.last_name[0]}
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold">{currentPatient.first_name} {currentPatient.last_name}</h2>
                        <div className="flex flex-wrap gap-4 mt-1 text-sm text-muted-foreground">
                          <span>DOB: {new Date(currentPatient.date_of_birth).toLocaleDateString()}</span>
                          <span>Age: {Math.floor((new Date().getTime() - new Date(currentPatient.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years</span>
                          <span>Gender: {currentPatient.gender}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => onNavigate('patients')}>
                        <Users className="w-4 h-4 mr-2" />
                        Change Patient
                      </Button>
                      <Button onClick={() => setShowRecordModal(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Record Vitals
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Current Vitals Dashboard */}
            {latestReading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Latest Vital Signs</h3>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="px-3 py-1">
                      <Clock className="w-3 h-3 mr-1" />
                      {formatTime(latestReading.timestamp)}
                    </Badge>
                  </div>
                </div>
                
                {/* Primary Vitals */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {renderVitalCard(
                    'Blood Pressure',
                    latestReading.bloodPressureSystolic && latestReading.bloodPressureDiastolic ? 
                      parseFloat(`${latestReading.bloodPressureSystolic}.${String(latestReading.bloodPressureDiastolic).padStart(2, '0')}`) : 
                      undefined,
                    ' mmHg',
                    <Gauge className="w-5 h-5 text-red-600" />,
                    latestReading.flags.some(f => f.parameter.includes('Blood Pressure'))
                  )}
                  
                  {renderVitalCard(
                    'Heart Rate',
                    latestReading.heartRate,
                    ' bpm',
                    <Heart className="w-5 h-5 text-red-600" />,
                    latestReading.flags.some(f => f.parameter.includes('Heart Rate'))
                  )}
                  
                  {renderVitalCard(
                    'Temperature',
                    latestReading.temperature,
                    '°C',
                    <Thermometer className="w-5 h-5 text-orange-600" />,
                    latestReading.flags.some(f => f.parameter.includes('Temperature'))
                  )}
                  
                  {renderVitalCard(
                    'Oxygen Sat',
                    latestReading.oxygenSaturation,
                    '%',
                    <Activity className="w-5 h-5 text-blue-600" />,
                    latestReading.flags.some(f => f.parameter.includes('Oxygen'))
                  )}
                </div>

                {/* Secondary Vitals */}
                {(latestReading.respiratoryRate || latestReading.height || latestReading.weight || latestReading.bmi) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {latestReading.respiratoryRate && renderVitalCard(
                      'Respiratory Rate',
                      latestReading.respiratoryRate,
                      '/min',
                      <Activity className="w-5 h-5 text-green-600" />,
                      latestReading.flags.some(f => f.parameter.includes('Respiratory'))
                    )}
                    {latestReading.height && renderVitalCard(
                      'Height',
                      latestReading.height,
                      'cm',
                      <Activity className="w-5 h-5 text-purple-600" />,
                      false
                    )}
                    {latestReading.weight && renderVitalCard(
                      'Weight',
                      latestReading.weight,
                      'kg',
                      <Activity className="w-5 h-5 text-indigo-600" />,
                      false
                    )}
                    {latestReading.bmi && renderVitalCard(
                      'BMI',
                      latestReading.bmi,
                      '',
                      <Activity className="w-5 h-5 text-pink-600" />,
                      latestReading.bmi > 30 || latestReading.bmi < 18.5
                    )}
                  </div>
                )}

                {/* Critical Alerts */}
                {latestReading.flags.length > 0 && (
                  <Card className="medical-card border-red-200 bg-red-50/50 dark:border-red-700 dark:bg-red-900/20">
                    <CardHeader className="medical-header bg-red-100/50 dark:bg-red-900/30">
                      <CardTitle className="flex items-center gap-3 text-red-800 dark:text-red-300">
                        <AlertTriangle className="w-5 h-5" />
                        Vital Signs Alerts
                        <Badge variant="destructive" className="ml-auto">
                          {latestReading.flags.length}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        {latestReading.flags.map((flag, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                            <Badge 
                              variant={flag.type === 'critical' ? 'destructive' : 'secondary'}
                              className="mt-0.5"
                            >
                              {flag.type}
                            </Badge>
                            <span className="text-sm flex-1">{flag.message}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}

            {/* Vitals History */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Tabs defaultValue="history" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="history">Vitals History</TabsTrigger>
                  <TabsTrigger value="trends">Trends & Charts</TabsTrigger>
                </TabsList>

                <TabsContent value="history" className="space-y-6">
                  <Card className="medical-card">
                    <CardHeader className="medical-header">
                      <CardTitle className="flex items-center justify-between">
                        <span>Vitals History</span>
                        <Badge variant="secondary">{vitalsHistory.length} readings</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      {vitalsHistory.length === 0 ? (
                        <div className="text-center py-12">
                          <Activity className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                          <h3 className="font-semibold mb-2">No vitals recorded</h3>
                          <p className="text-muted-foreground mb-4">Start recording vital signs to see history</p>
                          <Button onClick={() => setShowRecordModal(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Record First Vitals
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {vitalsHistory.map((reading, index) => (
                            <motion.div
                              key={reading.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                            >
                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline">
                                    <Clock className="w-3 h-3 mr-1" />
                                    {formatTime(reading.timestamp)}
                                  </Badge>
                                  <span className="text-sm text-muted-foreground">
                                    by {reading.recordedBy}
                                  </span>
                                </div>
                                {reading.flags.length > 0 && (
                                  <Badge variant="destructive">
                                    {reading.flags.length} alert{reading.flags.length !== 1 ? 's' : ''}
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-4">
                                {reading.bloodPressureSystolic && (
                                  <div className="text-center p-2 rounded-md bg-muted/50">
                                    <div className="text-xs text-muted-foreground mb-1">BP</div>
                                    <div className="font-medium">
                                      {reading.bloodPressureSystolic}/{reading.bloodPressureDiastolic}
                                    </div>
                                  </div>
                                )}
                                {reading.heartRate && (
                                  <div className="text-center p-2 rounded-md bg-muted/50">
                                    <div className="text-xs text-muted-foreground mb-1">HR</div>
                                    <div className="font-medium">{reading.heartRate} bpm</div>
                                  </div>
                                )}
                                {reading.temperature && (
                                  <div className="text-center p-2 rounded-md bg-muted/50">
                                    <div className="text-xs text-muted-foreground mb-1">Temp</div>
                                    <div className="font-medium">{reading.temperature}°C</div>
                                  </div>
                                )}
                                {reading.oxygenSaturation && (
                                  <div className="text-center p-2 rounded-md bg-muted/50">
                                    <div className="text-xs text-muted-foreground mb-1">O2 Sat</div>
                                    <div className="font-medium">{reading.oxygenSaturation}%</div>
                                  </div>
                                )}
                                {reading.respiratoryRate && (
                                  <div className="text-center p-2 rounded-md bg-muted/50">
                                    <div className="text-xs text-muted-foreground mb-1">RR</div>
                                    <div className="font-medium">{reading.respiratoryRate}/min</div>
                                  </div>
                                )}
                                {reading.bmi && (
                                  <div className="text-center p-2 rounded-md bg-muted/50">
                                    <div className="text-xs text-muted-foreground mb-1">BMI</div>
                                    <div className="font-medium">{reading.bmi}</div>
                                  </div>
                                )}
                              </div>
                              
                              {reading.notes && (
                                <div className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-md">
                                  <strong>Notes:</strong> {reading.notes}
                                </div>
                              )}
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="trends">
                  <Card className="medical-card">
                    <CardContent className="text-center py-16">
                      <TrendingUp className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-semibold mb-2">Trends & Analytics</h3>
                      <p className="text-muted-foreground">
                        Vitals trends and analytics charts will be available here
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </motion.div>
          </>
        )}
      </div>

      {/* Record Vitals Modal */}
      <Dialog open={showRecordModal} onOpenChange={setShowRecordModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" aria-describedby="record-vitals-description">
          <DialogHeader>
            <DialogTitle>Record Vital Signs</DialogTitle>
            <DialogDescription id="record-vitals-description">
              Record new vital signs for {currentPatient?.first_name} {currentPatient?.last_name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Blood Pressure */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Blood Pressure (mmHg)</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="120"
                    value={newVitals.bloodPressureSystolic}
                    onChange={(e) => setNewVitals({ ...newVitals, bloodPressureSystolic: e.target.value })}
                    className="flex-1"
                  />
                  <div className="flex items-center px-3 text-muted-foreground">/</div>
                  <Input
                    type="number"
                    placeholder="80"
                    value={newVitals.bloodPressureDiastolic}
                    onChange={(e) => setNewVitals({ ...newVitals, bloodPressureDiastolic: e.target.value })}
                    className="flex-1"
                  />
                </div>
              </div>

              {/* Heart Rate */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Heart Rate (bpm)</Label>
                <Input
                  type="number"
                  placeholder="72"
                  value={newVitals.heartRate}
                  onChange={(e) => setNewVitals({ ...newVitals, heartRate: e.target.value })}
                />
              </div>

              {/* Temperature */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Temperature (°C)</Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="36.5"
                  value={newVitals.temperature}
                  onChange={(e) => setNewVitals({ ...newVitals, temperature: e.target.value })}
                />
              </div>

              {/* Respiratory Rate */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Respiratory Rate (/min)</Label>
                <Input
                  type="number"
                  placeholder="16"
                  value={newVitals.respiratoryRate}
                  onChange={(e) => setNewVitals({ ...newVitals, respiratoryRate: e.target.value })}
                />
              </div>

              {/* Oxygen Saturation */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Oxygen Saturation (%)</Label>
                <Input
                  type="number"
                  placeholder="98"
                  value={newVitals.oxygenSaturation}
                  onChange={(e) => setNewVitals({ ...newVitals, oxygenSaturation: e.target.value })}
                />
              </div>

              {/* Height */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Height (cm)</Label>
                <Input
                  type="number"
                  placeholder="170"
                  value={newVitals.height}
                  onChange={(e) => setNewVitals({ ...newVitals, height: e.target.value })}
                />
              </div>

              {/* Weight */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Weight (kg)</Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="70"
                  value={newVitals.weight}
                  onChange={(e) => setNewVitals({ ...newVitals, weight: e.target.value })}
                />
              </div>

              {/* BMI (calculated) */}
              {calculateBMI(newVitals.height, newVitals.weight) && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">BMI (kg/m²)</Label>
                  <Input
                    value={calculateBMI(newVitals.height, newVitals.weight)}
                    readOnly
                    className="bg-muted"
                  />
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Notes</Label>
              <Textarea
                placeholder="Additional observations or notes..."
                value={newVitals.notes}
                onChange={(e) => setNewVitals({ ...newVitals, notes: e.target.value })}
                rows={3}
              />
            </div>

            {/* Vital Analysis */}
            {Object.values(newVitals).some(v => v !== '') && (
              <div className="p-4 bg-muted/50 rounded-lg">
                <h4 className="font-medium mb-3">Vital Signs Analysis</h4>
                {analyzeVitals(newVitals).length > 0 ? (
                  <div className="space-y-2">
                    {analyzeVitals(newVitals).map((flag, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Badge 
                          variant={flag.type === 'critical' ? 'destructive' : 'secondary'}
                        >
                          {flag.type}
                        </Badge>
                        <span className="text-sm">{flag.message}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">All vital signs within normal ranges</span>
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-border">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowRecordModal(false);
                  resetVitalsForm();
                }}
              >
                Cancel
              </Button>
              <Button 
                onClick={saveVitals}
                disabled={Object.values(newVitals).every(v => v === '')}
              >
                <Save className="w-4 h-4 mr-2" />
                Save Vitals
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}