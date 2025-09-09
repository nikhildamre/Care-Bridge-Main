import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Badge } from "../ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { 
  Heart,
  Activity,
  Thermometer,
  Gauge,
  AlertTriangle,
  CheckCircle,
  Clock,
  Save,
  Plus,
  Edit,
  Users
} from "lucide-react";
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
  user: any;
  systemStatus?: any;
}

const NORMAL_RANGES = {
  bloodPressureSystolic: { min: 90, max: 140 },
  bloodPressureDiastolic: { min: 60, max: 90 },
  heartRate: { min: 60, max: 100 },
  temperature: { min: 36.1, max: 37.2 },
  respiratoryRate: { min: 12, max: 20 },
  oxygenSaturation: { min: 95, max: 100 }
};

// Mock patients for selection
const MOCK_PATIENTS = [
  { id: 'P001', name: 'John Smith', room: '101A' },
  { id: 'P002', name: 'Maria Garcia', room: '102B' },
  { id: 'P003', name: 'David Wilson', room: '103A' },
  { id: 'P004', name: 'Sarah Johnson', room: '104B' }
];

export function VitalsMonitoring({ user, systemStatus }: VitalsMonitoringProps) {
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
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

  // Load vitals history for selected patient
  useEffect(() => {
    if (selectedPatient && systemStatus?.mode === 'demo') {
      const mockHistory: VitalReading[] = [
        {
          id: '1',
          patientId: selectedPatient.id,
          patientName: selectedPatient.name,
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
          patientId: selectedPatient.id,
          patientName: selectedPatient.name,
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
        }
      ];
      setVitalsHistory(mockHistory);
    }
  }, [selectedPatient, systemStatus]);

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

  const saveVitals = () => {
    if (!selectedPatient) return;

    const bmi = calculateBMI(newVitals.height, newVitals.weight);
    
    const vitalReading: VitalReading = {
      id: Date.now().toString(),
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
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
    
    // Clear form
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

    setShowRecordModal(false);
    toast.success('Vital signs recorded successfully');
  };

  const updateVitalReading = () => {
    if (!editingReading) return;

    const bmi = calculateBMI(newVitals.height, newVitals.weight);
    
    const updatedReading: VitalReading = {
      ...editingReading,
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

    setVitalsHistory(prev => 
      prev.map(reading => 
        reading.id === editingReading.id ? updatedReading : reading
      )
    );

    setShowEditModal(false);
    setEditingReading(null);
    toast.success('Vital signs updated successfully');
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleString();
  };

  const renderVitalCard = (title: string, value: number | undefined, unit: string, icon: any, isAbnormal: boolean) => {
    return (
      <Card className={`medical-card ${isAbnormal ? 'border-orange-300 bg-orange-50/30 dark:border-orange-800 dark:bg-orange-900/20' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            {icon}
            <span className="text-sm">{title}</span>
          </div>
          <div className="text-2xl">
            {value ? `${value}${unit}` : '--'}
          </div>
          {isAbnormal && (
            <div className="flex items-center gap-1 mt-1">
              <AlertTriangle className="w-3 h-3 text-orange-600" />
              <span className="text-xs text-orange-600">Abnormal</span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const latestReading = vitalsHistory[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2>Vitals Monitoring</h2>
          <p className="text-muted-foreground">
            Record and monitor patient vital signs
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => setShowRecordModal(true)}
            disabled={!selectedPatient}
          >
            <Plus className="w-4 h-4 mr-2" />
            Record Vitals
          </Button>
        </div>
      </div>

      {/* Patient Selection */}
      <Card className="medical-card">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Users className="w-6 h-6 text-cb-600" />
              <div>
                <Label>Select Patient</Label>
                <Select value={selectedPatient?.id || ''} onValueChange={(value) => {
                  const patient = MOCK_PATIENTS.find(p => p.id === value);
                  setSelectedPatient(patient);
                }}>
                  <SelectTrigger className="w-64 mt-2">
                    <SelectValue placeholder="Choose a patient..." />
                  </SelectTrigger>
                  <SelectContent>
                    {MOCK_PATIENTS.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.name} - Room {patient.room}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {selectedPatient && (
              <div className="text-right">
                <p className="font-medium">{selectedPatient.name}</p>
                <p className="text-sm text-muted-foreground">Room {selectedPatient.room}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedPatient ? (
        <>
          {/* Current Vitals Dashboard */}
          {latestReading && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3>Latest Vitals</h3>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatTime(latestReading.timestamp)}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingReading(latestReading);
                      setNewVitals({
                        bloodPressureSystolic: latestReading.bloodPressureSystolic?.toString() || '',
                        bloodPressureDiastolic: latestReading.bloodPressureDiastolic?.toString() || '',
                        heartRate: latestReading.heartRate?.toString() || '',
                        temperature: latestReading.temperature?.toString() || '',
                        respiratoryRate: latestReading.respiratoryRate?.toString() || '',
                        oxygenSaturation: latestReading.oxygenSaturation?.toString() || '',
                        height: latestReading.height?.toString() || '',
                        weight: latestReading.weight?.toString() || '',
                        notes: latestReading.notes || ''
                      });
                      setShowEditModal(true);
                    }}
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {renderVitalCard(
                  'Blood Pressure',
                  latestReading.bloodPressureSystolic ? 
                    parseFloat(`${latestReading.bloodPressureSystolic}.${latestReading.bloodPressureDiastolic}`) :
                    undefined,
                  ' mmHg',
                  <Gauge className="w-4 h-4 text-red-600" />,
                  latestReading.flags.some(f => f.parameter.includes('Blood Pressure'))
                )}
                
                {renderVitalCard(
                  'Heart Rate',
                  latestReading.heartRate,
                  ' bpm',
                  <Heart className="w-4 h-4 text-red-600" />,
                  latestReading.flags.some(f => f.parameter.includes('Heart Rate'))
                )}
                
                {renderVitalCard(
                  'Temperature',
                  latestReading.temperature,
                  '°C',
                  <Thermometer className="w-4 h-4 text-orange-600" />,
                  latestReading.flags.some(f => f.parameter.includes('Temperature'))
                )}
                
                {renderVitalCard(
                  'Oxygen Sat',
                  latestReading.oxygenSaturation,
                  '%',
                  <Activity className="w-4 h-4 text-blue-600" />,
                  latestReading.flags.some(f => f.parameter.includes('Oxygen'))
                )}
              </div>

              {/* Additional Vitals Row */}
              {(latestReading.respiratoryRate || latestReading.height || latestReading.weight || latestReading.bmi) && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {latestReading.respiratoryRate && renderVitalCard(
                    'Resp Rate',
                    latestReading.respiratoryRate,
                    '/min',
                    <Activity className="w-4 h-4 text-green-600" />,
                    latestReading.flags.some(f => f.parameter.includes('Respiratory'))
                  )}
                  {latestReading.height && renderVitalCard(
                    'Height',
                    latestReading.height,
                    'cm',
                    <Activity className="w-4 h-4 text-purple-600" />,
                    false
                  )}
                  {latestReading.weight && renderVitalCard(
                    'Weight',
                    latestReading.weight,
                    'kg',
                    <Activity className="w-4 h-4 text-indigo-600" />,
                    false
                  )}
                  {latestReading.bmi && renderVitalCard(
                    'BMI',
                    latestReading.bmi,
                    '',
                    <Activity className="w-4 h-4 text-pink-600" />,
                    latestReading.bmi > 30 || latestReading.bmi < 18.5
                  )}
                </div>
              )}

              {/* Critical Alerts */}
              {latestReading.flags.length > 0 && (
                <Card className="medical-card border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-900/20">
                  <CardHeader className="medical-header bg-red-100 dark:bg-red-900/40">
                    <CardTitle className="flex items-center gap-2 text-red-800 dark:text-red-300">
                      <AlertTriangle className="w-5 h-5" />
                      Vital Signs Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {latestReading.flags.map((flag, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Badge 
                            variant={flag.type === 'critical' ? 'destructive' : 'secondary'}
                            className="text-xs"
                          >
                            {flag.type}
                          </Badge>
                          <span className="text-sm">{flag.message}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Vitals History */}
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle>Vitals History</CardTitle>
            </CardHeader>
            <CardContent>
              {vitalsHistory.length === 0 ? (
                <div className="text-center py-8">
                  <Activity className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3>No vitals recorded</h3>
                  <p className="text-muted-foreground">Start recording vital signs to see history</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {vitalsHistory.slice(1).map((reading) => (
                    <motion.div
                      key={reading.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-3">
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
                          <Badge variant="destructive" className="text-xs">
                            {reading.flags.length} alert{reading.flags.length !== 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                        {reading.bloodPressureSystolic && (
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground">BP</div>
                            <div>{reading.bloodPressureSystolic}/{reading.bloodPressureDiastolic}</div>
                          </div>
                        )}
                        {reading.heartRate && (
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground">HR</div>
                            <div>{reading.heartRate} bpm</div>
                          </div>
                        )}
                        {reading.temperature && (
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground">Temp</div>
                            <div>{reading.temperature}°C</div>
                          </div>
                        )}
                        {reading.oxygenSaturation && (
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground">O2 Sat</div>
                            <div>{reading.oxygenSaturation}%</div>
                          </div>
                        )}
                      </div>
                      
                      {reading.notes && (
                        <div className="text-sm text-muted-foreground">
                          Notes: {reading.notes}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <Card className="medical-card">
          <CardContent className="text-center py-12">
            <Activity className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3>Select a Patient</h3>
            <p className="text-muted-foreground">Choose a patient from the dropdown above to view and record vital signs</p>
          </CardContent>
        </Card>
      )}

      {/* Record Vitals Modal */}
      <Dialog open={showRecordModal} onOpenChange={setShowRecordModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" aria-describedby="record-vitals-description">
          <DialogHeader>
            <DialogTitle>Record Vital Signs</DialogTitle>
            <DialogDescription id="record-vitals-description">
              Record new vital signs for {selectedPatient?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Blood Pressure */}
              <div>
                <Label>Blood Pressure (mmHg)</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    type="number"
                    placeholder="120"
                    value={newVitals.bloodPressureSystolic}
                    onChange={(e) => setNewVitals({ ...newVitals, bloodPressureSystolic: e.target.value })}
                  />
                  <span className="self-center text-muted-foreground">/</span>
                  <Input
                    type="number"
                    placeholder="80"
                    value={newVitals.bloodPressureDiastolic}
                    onChange={(e) => setNewVitals({ ...newVitals, bloodPressureDiastolic: e.target.value })}
                  />
                </div>
              </div>

              {/* Heart Rate */}
              <div>
                <Label>Heart Rate (bpm)</Label>
                <Input
                  type="number"
                  placeholder="72"
                  value={newVitals.heartRate}
                  onChange={(e) => setNewVitals({ ...newVitals, heartRate: e.target.value })}
                  className="mt-2"
                />
              </div>

              {/* Temperature */}
              <div>
                <Label>Temperature (°C)</Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="36.5"
                  value={newVitals.temperature}
                  onChange={(e) => setNewVitals({ ...newVitals, temperature: e.target.value })}
                  className="mt-2"
                />
              </div>

              {/* Respiratory Rate */}
              <div>
                <Label>Respiratory Rate (/min)</Label>
                <Input
                  type="number"
                  placeholder="16"
                  value={newVitals.respiratoryRate}
                  onChange={(e) => setNewVitals({ ...newVitals, respiratoryRate: e.target.value })}
                  className="mt-2"
                />
              </div>

              {/* Oxygen Saturation */}
              <div>
                <Label>Oxygen Saturation (%)</Label>
                <Input
                  type="number"
                  placeholder="98"
                  value={newVitals.oxygenSaturation}
                  onChange={(e) => setNewVitals({ ...newVitals, oxygenSaturation: e.target.value })}
                  className="mt-2"
                />
              </div>

              {/* Height */}
              <div>
                <Label>Height (cm)</Label>
                <Input
                  type="number"
                  placeholder="170"
                  value={newVitals.height}
                  onChange={(e) => setNewVitals({ ...newVitals, height: e.target.value })}
                  className="mt-2"
                />
              </div>

              {/* Weight */}
              <div>
                <Label>Weight (kg)</Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="70"
                  value={newVitals.weight}
                  onChange={(e) => setNewVitals({ ...newVitals, weight: e.target.value })}
                  className="mt-2"
                />
              </div>

              {/* BMI (calculated) */}
              {calculateBMI(newVitals.height, newVitals.weight) && (
                <div>
                  <Label>BMI (kg/m²)</Label>
                  <Input
                    value={calculateBMI(newVitals.height, newVitals.weight)}
                    readOnly
                    className="mt-2 bg-muted"
                  />
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <Label>Notes</Label>
              <Textarea
                placeholder="Additional observations or notes..."
                value={newVitals.notes}
                onChange={(e) => setNewVitals({ ...newVitals, notes: e.target.value })}
                className="mt-2"
                rows={3}
              />
            </div>

            {/* Vital Analysis */}
            {Object.values(newVitals).some(v => v !== '') && (
              <div className="p-4 bg-muted/50 rounded-lg">
                <h4>Vital Signs Analysis</h4>
                {analyzeVitals(newVitals).length > 0 ? (
                  <div className="space-y-2">
                    {analyzeVitals(newVitals).map((flag, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Badge 
                          variant={flag.type === 'critical' ? 'destructive' : 'secondary'}
                          className="text-xs"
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

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowRecordModal(false)}>
                Cancel
              </Button>
              <Button 
                onClick={saveVitals}
                disabled={Object.values(newVitals).every(v => v === '')}
              >
                <Save className="w-4 h-4 mr-2" />
                Record Vitals
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Vitals Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" aria-describedby="edit-vitals-description">
          <DialogHeader>
            <DialogTitle>Edit Vital Signs</DialogTitle>
            <DialogDescription id="edit-vitals-description">
              Update vital signs for {selectedPatient?.name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Same fields as record modal but for editing */}
              <div>
                <Label>Blood Pressure (mmHg)</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    type="number"
                    placeholder="120"
                    value={newVitals.bloodPressureSystolic}
                    onChange={(e) => setNewVitals({ ...newVitals, bloodPressureSystolic: e.target.value })}
                  />
                  <span className="self-center text-muted-foreground">/</span>
                  <Input
                    type="number"
                    placeholder="80"
                    value={newVitals.bloodPressureDiastolic}
                    onChange={(e) => setNewVitals({ ...newVitals, bloodPressureDiastolic: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <Label>Heart Rate (bpm)</Label>
                <Input
                  type="number"
                  placeholder="72"
                  value={newVitals.heartRate}
                  onChange={(e) => setNewVitals({ ...newVitals, heartRate: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Temperature (°C)</Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="36.5"
                  value={newVitals.temperature}
                  onChange={(e) => setNewVitals({ ...newVitals, temperature: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Respiratory Rate (/min)</Label>
                <Input
                  type="number"
                  placeholder="16"
                  value={newVitals.respiratoryRate}
                  onChange={(e) => setNewVitals({ ...newVitals, respiratoryRate: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Oxygen Saturation (%)</Label>
                <Input
                  type="number"
                  placeholder="98"
                  value={newVitals.oxygenSaturation}
                  onChange={(e) => setNewVitals({ ...newVitals, oxygenSaturation: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Height (cm)</Label>
                <Input
                  type="number"
                  placeholder="170"
                  value={newVitals.height}
                  onChange={(e) => setNewVitals({ ...newVitals, height: e.target.value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Weight (kg)</Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="70"
                  value={newVitals.weight}
                  onChange={(e) => setNewVitals({ ...newVitals, weight: e.target.value })}
                  className="mt-2"
                />
              </div>

              {calculateBMI(newVitals.height, newVitals.weight) && (
                <div>
                  <Label>BMI (kg/m²)</Label>
                  <Input
                    value={calculateBMI(newVitals.height, newVitals.weight)}
                    readOnly
                    className="mt-2 bg-muted"
                  />
                </div>
              )}
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea
                placeholder="Additional observations or notes..."
                value={newVitals.notes}
                onChange={(e) => setNewVitals({ ...newVitals, notes: e.target.value })}
                className="mt-2"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </Button>
              <Button onClick={updateVitalReading}>
                <Save className="w-4 h-4 mr-2" />
                Update Vitals
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}