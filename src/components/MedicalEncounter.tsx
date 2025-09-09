import { useState } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Separator } from "./ui/separator";
import { 
  Stethoscope, 
  User, 
  Activity,
  Heart,
  Thermometer,
  FileText,
  Clock,
  Save,
  Send,
  ArrowLeft,
  Plus,
  Trash2,
  AlertTriangle
} from "lucide-react";
import { UserProfile, Patient } from '../types';

interface VitalSigns {
  bloodPressureSystolic?: string;
  bloodPressureDiastolic?: string;
  heartRate?: string;
  temperature?: string;
  respiratoryRate?: string;
  oxygenSaturation?: string;
  height?: string;
  weight?: string;
  bmi?: string;
}

interface Assessment {
  id: string;
  code?: string;
  description: string;
  severity: 'mild' | 'moderate' | 'severe';
  status: 'active' | 'resolved' | 'chronic';
}

interface Plan {
  id: string;
  category: 'medication' | 'procedure' | 'followup' | 'lifestyle' | 'referral';
  description: string;
  instructions?: string;
  dueDate?: string;
}

interface MedicalEncounterProps {
  user: UserProfile;
  patients: Patient[];
  selectedPatient: Patient | null;
  onNavigate: (view: string, data?: any) => void;
  onBack: (targetView?: string) => void;
  onPatientSelect: (patient: Patient | null) => void;
}

export function MedicalEncounter({
  user,
  patients,
  selectedPatient,
  onNavigate,
  onBack,
  onPatientSelect
}: MedicalEncounterProps) {
  const [currentPatient, setCurrentPatient] = useState(selectedPatient);
  const [encounterType, setEncounterType] = useState<string>('');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [historyOfPresentIllness, setHistoryOfPresentIllness] = useState('');
  const [reviewOfSystems, setReviewOfSystems] = useState('');
  const [physicalExam, setPhysicalExam] = useState('');
  const [vitals, setVitals] = useState<VitalSigns>({});
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [encounterNotes, setEncounterNotes] = useState('');

  const updateVital = (key: keyof VitalSigns, value: string) => {
    setVitals(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Auto-calculate BMI if height and weight are available
    if (key === 'height' || key === 'weight') {
      const height = key === 'height' ? parseFloat(value) : parseFloat(vitals.height || '0');
      const weight = key === 'weight' ? parseFloat(value) : parseFloat(vitals.weight || '0');
      
      if (height > 0 && weight > 0) {
        const heightInMeters = height / 100; // assuming height in cm
        const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
        setVitals(prev => ({ ...prev, bmi }));
      }
    }
  };

  const addAssessment = () => {
    const newAssessment: Assessment = {
      id: Date.now().toString(),
      description: '',
      severity: 'mild',
      status: 'active'
    };
    setAssessments([...assessments, newAssessment]);
  };

  const updateAssessment = (id: string, field: keyof Assessment, value: string) => {
    setAssessments(assessments.map(a => 
      a.id === id ? { ...a, [field]: value } : a
    ));
  };

  const removeAssessment = (id: string) => {
    setAssessments(assessments.filter(a => a.id !== id));
  };

  const addPlan = (category: Plan['category'] = 'medication') => {
    const newPlan: Plan = {
      id: Date.now().toString(),
      category,
      description: '',
      instructions: ''
    };
    setPlans([...plans, newPlan]);
  };

  const updatePlan = (id: string, field: keyof Plan, value: string) => {
    setPlans(plans.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ));
  };

  const removePlan = (id: string) => {
    setPlans(plans.filter(p => p.id !== id));
  };

  const saveEncounter = () => {
    const encounter = {
      patientId: currentPatient?.id,
      providerId: user.id,
      encounterType,
      chiefComplaint,
      historyOfPresentIllness,
      reviewOfSystems,
      physicalExam,
      vitals,
      assessments,
      plans,
      notes: encounterNotes,
      timestamp: new Date().toISOString()
    };
    
    console.log('Saving encounter:', encounter);
    alert('Encounter saved successfully!');
  };

  const finalizeEncounter = () => {
    saveEncounter();
    // Navigate to patient summary or encounters list
    onNavigate('patients', currentPatient);
  };

  const getPlanCategoryIcon = (category: string) => {
    switch (category) {
      case 'medication': return '💊';
      case 'procedure': return '🏥';
      case 'followup': return '📅';
      case 'lifestyle': return '🏃';
      case 'referral': return '👨‍⚕️';
      default: return '📝';
    }
  };

  const isVitalAbnormal = (vital: string, value: string) => {
    if (!value) return false;
    const num = parseFloat(value);
    
    switch (vital) {
      case 'bloodPressureSystolic':
        return num > 140 || num < 90;
      case 'bloodPressureDiastolic':
        return num > 90 || num < 60;
      case 'heartRate':
        return num > 100 || num < 60;
      case 'temperature':
        return num > 37.2 || num < 36.1;
      case 'respiratoryRate':
        return num > 20 || num < 12;
      case 'oxygenSaturation':
        return num < 95;
      default:
        return false;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => onBack()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="flex items-center gap-2">
              <Stethoscope className="w-6 h-6 text-cb-600" />
              Medical Encounter
            </h1>
            <p className="text-muted-foreground">
              Document patient encounter and treatment
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={saveEncounter}>
            <Save className="w-4 h-4 mr-2" />
            Save Draft
          </Button>
          <Button onClick={finalizeEncounter}>
            <Send className="w-4 h-4 mr-2" />
            Finalize
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Patient Info */}
        <Card className="medical-card">
          <CardHeader className="medical-header">
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Patient
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentPatient ? (
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold">{currentPatient.first_name} {currentPatient.last_name}</h3>
                  <p className="text-sm text-muted-foreground">
                    DOB: {new Date(currentPatient.date_of_birth).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Age: {Math.floor((new Date().getTime() - new Date(currentPatient.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Gender: {currentPatient.gender}
                  </p>
                </div>
                
                <Separator />
                
                <div>
                  <Label htmlFor="encounterType">Encounter Type</Label>
                  <Select value={encounterType} onValueChange={setEncounterType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="routine">Routine Visit</SelectItem>
                      <SelectItem value="followup">Follow-up</SelectItem>
                      <SelectItem value="acute">Acute Care</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                      <SelectItem value="consultation">Consultation</SelectItem>
                      <SelectItem value="procedure">Procedure</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-muted-foreground mb-2">No patient selected</p>
                <Button onClick={() => onNavigate('patients')}>
                  Select Patient
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <Tabs defaultValue="subjective" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="subjective">Subjective</TabsTrigger>
              <TabsTrigger value="objective">Objective</TabsTrigger>
              <TabsTrigger value="vitals">Vitals</TabsTrigger>
              <TabsTrigger value="assessment">Assessment</TabsTrigger>
              <TabsTrigger value="plan">Plan</TabsTrigger>
            </TabsList>

            <TabsContent value="subjective" className="space-y-6">
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle>Subjective Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="chiefComplaint">Chief Complaint</Label>
                    <Input
                      id="chiefComplaint"
                      value={chiefComplaint}
                      onChange={(e) => setChiefComplaint(e.target.value)}
                      placeholder="Patient's main concern or reason for visit"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="hpi">History of Present Illness</Label>
                    <Textarea
                      id="hpi"
                      value={historyOfPresentIllness}
                      onChange={(e) => setHistoryOfPresentIllness(e.target.value)}
                      placeholder="Detailed description of the current problem, including onset, duration, quality, severity, timing, context, modifying factors, and associated signs/symptoms"
                      className="min-h-32 mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="ros">Review of Systems</Label>
                    <Textarea
                      id="ros"
                      value={reviewOfSystems}
                      onChange={(e) => setReviewOfSystems(e.target.value)}
                      placeholder="Systematic review of body systems: Constitutional, ENT, Cardiovascular, Respiratory, GI, GU, Musculoskeletal, Integumentary, Neurological, Psychiatric, Endocrine, Hematologic/Lymphatic, Allergic/Immunologic"
                      className="min-h-24 mt-2"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="objective" className="space-y-6">
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle>Physical Examination</CardTitle>
                </CardHeader>
                <CardContent>
                  <div>
                    <Label htmlFor="physicalExam">Physical Exam Findings</Label>
                    <Textarea
                      id="physicalExam"
                      value={physicalExam}
                      onChange={(e) => setPhysicalExam(e.target.value)}
                      placeholder="Document physical examination findings by body system: General appearance, HEENT, Neck, Cardiac, Pulmonary, Abdominal, Extremities, Skin, Neurologic, Psychiatric"
                      className="min-h-48 mt-2"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="vitals" className="space-y-6">
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-cb-600" />
                    Vital Signs
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label>Blood Pressure</Label>
                      <div className="flex gap-2 mt-2">
                        <Input
                          value={vitals.bloodPressureSystolic || ''}
                          onChange={(e) => updateVital('bloodPressureSystolic', e.target.value)}
                          placeholder="120"
                          className={isVitalAbnormal('bloodPressureSystolic', vitals.bloodPressureSystolic || '') ? 'border-red-500' : ''}
                        />
                        <span className="self-center text-muted-foreground">/</span>
                        <Input
                          value={vitals.bloodPressureDiastolic || ''}
                          onChange={(e) => updateVital('bloodPressureDiastolic', e.target.value)}
                          placeholder="80"
                          className={isVitalAbnormal('bloodPressureDiastolic', vitals.bloodPressureDiastolic || '') ? 'border-red-500' : ''}
                        />
                        <span className="self-center text-sm text-muted-foreground">mmHg</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="heartRate">Heart Rate</Label>
                      <div className="flex gap-2 mt-2">
                        <Input
                          id="heartRate"
                          value={vitals.heartRate || ''}
                          onChange={(e) => updateVital('heartRate', e.target.value)}
                          placeholder="72"
                          className={isVitalAbnormal('heartRate', vitals.heartRate || '') ? 'border-red-500' : ''}
                        />
                        <span className="self-center text-sm text-muted-foreground">bpm</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="temperature">Temperature</Label>
                      <div className="flex gap-2 mt-2">
                        <Input
                          id="temperature"
                          value={vitals.temperature || ''}
                          onChange={(e) => updateVital('temperature', e.target.value)}
                          placeholder="36.5"
                          className={isVitalAbnormal('temperature', vitals.temperature || '') ? 'border-red-500' : ''}
                        />
                        <span className="self-center text-sm text-muted-foreground">°C</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="respiratoryRate">Respiratory Rate</Label>
                      <div className="flex gap-2 mt-2">
                        <Input
                          id="respiratoryRate"
                          value={vitals.respiratoryRate || ''}
                          onChange={(e) => updateVital('respiratoryRate', e.target.value)}
                          placeholder="16"
                          className={isVitalAbnormal('respiratoryRate', vitals.respiratoryRate || '') ? 'border-red-500' : ''}
                        />
                        <span className="self-center text-sm text-muted-foreground">/min</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="oxygenSaturation">Oxygen Saturation</Label>
                      <div className="flex gap-2 mt-2">
                        <Input
                          id="oxygenSaturation"
                          value={vitals.oxygenSaturation || ''}
                          onChange={(e) => updateVital('oxygenSaturation', e.target.value)}
                          placeholder="98"
                          className={isVitalAbnormal('oxygenSaturation', vitals.oxygenSaturation || '') ? 'border-red-500' : ''}
                        />
                        <span className="self-center text-sm text-muted-foreground">%</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="height">Height</Label>
                      <div className="flex gap-2 mt-2">
                        <Input
                          id="height"
                          value={vitals.height || ''}
                          onChange={(e) => updateVital('height', e.target.value)}
                          placeholder="170"
                        />
                        <span className="self-center text-sm text-muted-foreground">cm</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="weight">Weight</Label>
                      <div className="flex gap-2 mt-2">
                        <Input
                          id="weight"
                          value={vitals.weight || ''}
                          onChange={(e) => updateVital('weight', e.target.value)}
                          placeholder="70"
                        />
                        <span className="self-center text-sm text-muted-foreground">kg</span>
                      </div>
                    </div>

                    {vitals.bmi && (
                      <div>
                        <Label>BMI</Label>
                        <div className="flex gap-2 mt-2">
                          <Input value={vitals.bmi} readOnly className="bg-muted" />
                          <span className="self-center text-sm text-muted-foreground">kg/m²</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Abnormal Vitals Alert */}
                  {Object.entries(vitals).some(([key, value]) => isVitalAbnormal(key, value || '')) && (
                    <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-center gap-2 text-orange-800">
                        <AlertTriangle className="w-5 h-5" />
                        <span className="font-medium">Abnormal Vitals Detected</span>
                      </div>
                      <p className="text-sm text-orange-700 mt-1">
                        Some vital signs are outside normal ranges. Please review and consider clinical significance.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="assessment" className="space-y-6">
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <div className="flex items-center justify-between">
                    <CardTitle>Assessment & Diagnosis</CardTitle>
                    <Button onClick={addAssessment} size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Assessment
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {assessments.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-medium mb-2">No assessments added</h3>
                      <p className="text-muted-foreground">Add clinical assessments and diagnoses</p>
                    </div>
                  ) : (
                    assessments.map((assessment, index) => (
                      <div key={assessment.id} className="p-4 border border-border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">Assessment #{index + 1}</Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeAssessment(assessment.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                          <div>
                            <Label>ICD-10 Code (Optional)</Label>
                            <Input
                              value={assessment.code || ''}
                              onChange={(e) => updateAssessment(assessment.id, 'code', e.target.value)}
                              placeholder="E11.9"
                            />
                          </div>
                          <div>
                            <Label>Severity</Label>
                            <Select
                              value={assessment.severity}
                              onValueChange={(value: any) => updateAssessment(assessment.id, 'severity', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="mild">Mild</SelectItem>
                                <SelectItem value="moderate">Moderate</SelectItem>
                                <SelectItem value="severe">Severe</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Status</Label>
                            <Select
                              value={assessment.status}
                              onValueChange={(value: any) => updateAssessment(assessment.id, 'status', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                                <SelectItem value="chronic">Chronic</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        <div>
                          <Label>Description</Label>
                          <Textarea
                            value={assessment.description}
                            onChange={(e) => updateAssessment(assessment.id, 'description', e.target.value)}
                            placeholder="Clinical assessment and differential diagnosis"
                            className="mt-1"
                          />
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="plan" className="space-y-6">
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <div className="flex items-center justify-between">
                    <CardTitle>Treatment Plan</CardTitle>
                    <div className="flex gap-2">
                      <Button onClick={() => addPlan('medication')} size="sm" variant="outline">
                        💊 Medication
                      </Button>
                      <Button onClick={() => addPlan('followup')} size="sm" variant="outline">
                        📅 Follow-up
                      </Button>
                      <Button onClick={() => addPlan()} size="sm">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Plan
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {plans.length === 0 ? (
                    <div className="text-center py-8">
                      <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-medium mb-2">No treatment plans added</h3>
                      <p className="text-muted-foreground">Add treatment plans and follow-up instructions</p>
                    </div>
                  ) : (
                    plans.map((plan, index) => (
                      <div key={plan.id} className="p-4 border border-border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{getPlanCategoryIcon(plan.category)}</span>
                            <Badge variant="outline">
                              {plan.category.charAt(0).toUpperCase() + plan.category.slice(1)}
                            </Badge>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removePlan(plan.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div>
                            <Label>Category</Label>
                            <Select
                              value={plan.category}
                              onValueChange={(value: any) => updatePlan(plan.id, 'category', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="medication">💊 Medication</SelectItem>
                                <SelectItem value="procedure">🏥 Procedure</SelectItem>
                                <SelectItem value="followup">📅 Follow-up</SelectItem>
                                <SelectItem value="lifestyle">🏃 Lifestyle</SelectItem>
                                <SelectItem value="referral">👨‍⚕️ Referral</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Due Date (Optional)</Label>
                            <Input
                              type="date"
                              value={plan.dueDate || ''}
                              onChange={(e) => updatePlan(plan.id, 'dueDate', e.target.value)}
                            />
                          </div>
                        </div>
                        
                        <div>
                          <Label>Description</Label>
                          <Input
                            value={plan.description}
                            onChange={(e) => updatePlan(plan.id, 'description', e.target.value)}
                            placeholder="Brief description of the plan item"
                          />
                        </div>
                        
                        <div>
                          <Label>Instructions</Label>
                          <Textarea
                            value={plan.instructions || ''}
                            onChange={(e) => updatePlan(plan.id, 'instructions', e.target.value)}
                            placeholder="Detailed instructions for the patient or other providers"
                            className="min-h-20"
                          />
                        </div>
                      </div>
                    ))
                  )}

                  {plans.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <Label htmlFor="encounterNotes">Additional Notes</Label>
                        <Textarea
                          id="encounterNotes"
                          value={encounterNotes}
                          onChange={(e) => setEncounterNotes(e.target.value)}
                          placeholder="Any additional notes or instructions for this encounter"
                          className="min-h-20 mt-2"
                        />
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}