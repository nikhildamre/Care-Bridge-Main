import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { 
  Pill, 
  Search, 
  Plus, 
  Trash2, 
  AlertTriangle, 
  User,
  FileText,
  ArrowLeft,
  Save,
  Send,
  Users
} from "lucide-react";
import { UserProfile, Patient } from '../types';
import { cardVariants } from '../utils/animations';
import { toast } from "sonner@2.0.3";

interface Medication {
  id: string;
  name: string;
  genericName?: string;
  strength: string;
  form: string;
  quantity: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  refills: number;
  category: string;
}

interface DrugInteraction {
  severity: 'high' | 'moderate' | 'low';
  description: string;
  medications: string[];
}

interface PrescriptionWriterProps {
  user: UserProfile;
  patients: Patient[];
  selectedPatient: Patient | null;
  onNavigate: (view: string, data?: any) => void;
  onBack: (targetView?: string) => void;
  onPatientSelect: (patient: Patient | null) => void;
}

// Mock medication database
const MEDICATION_DATABASE = [
  { id: '1', name: 'Lisinopril', genericName: 'Lisinopril', strength: '10mg', form: 'Tablet', category: 'ACE Inhibitor' },
  { id: '2', name: 'Metformin', genericName: 'Metformin HCl', strength: '500mg', form: 'Tablet', category: 'Antidiabetic' },
  { id: '3', name: 'Atorvastatin', genericName: 'Atorvastatin Calcium', strength: '20mg', form: 'Tablet', category: 'Statin' },
  { id: '4', name: 'Amlodipine', genericName: 'Amlodipine Besylate', strength: '5mg', form: 'Tablet', category: 'Calcium Channel Blocker' },
  { id: '5', name: 'Omeprazole', genericName: 'Omeprazole', strength: '20mg', form: 'Capsule', category: 'Proton Pump Inhibitor' },
  { id: '6', name: 'Levothyroxine', genericName: 'Levothyroxine Sodium', strength: '50mcg', form: 'Tablet', category: 'Thyroid Hormone' },
  { id: '7', name: 'Amoxicillin', genericName: 'Amoxicillin', strength: '500mg', form: 'Capsule', category: 'Antibiotic' },
];

export function PrescriptionWriter({
  user,
  patients,
  selectedPatient,
  onNavigate,
  onBack,
  onPatientSelect
}: PrescriptionWriterProps) {
  // Ensure patients is always an array
  const safePatients = Array.isArray(patients) ? patients : [];
  const [medications, setMedications] = useState<Medication[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPatient, setCurrentPatient] = useState(selectedPatient);
  const [interactions, setInteractions] = useState<DrugInteraction[]>([]);
  const [prescriptionNotes, setPrescriptionNotes] = useState('');
  const [showPatientSelector, setShowPatientSelector] = useState(false);
  const [patientSearchQuery, setPatientSearchQuery] = useState('');

  // Update current patient when selectedPatient changes
  useEffect(() => {
    setCurrentPatient(selectedPatient);
  }, [selectedPatient]);

  const filteredMedicationDatabase = MEDICATION_DATABASE.filter(med =>
    (med.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (med.genericName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPatients = safePatients.filter(patient => {
    // Ensure patient has an id to prevent rendering issues
    if (!patient || !patient.id) return false;
    
    return `${patient.first_name || ''} ${patient.last_name || ''}`.toLowerCase().includes(patientSearchQuery.toLowerCase()) ||
           (patient.id || '').toLowerCase().includes(patientSearchQuery.toLowerCase());
  });

  const addMedication = (selectedMed: any) => {
    const newMedication: Medication = {
      id: Date.now().toString(),
      name: selectedMed.name,
      genericName: selectedMed.genericName,
      strength: selectedMed.strength,
      form: selectedMed.form,
      quantity: '30',
      dosage: '1',
      frequency: 'Once daily',
      duration: '30 days',
      instructions: 'Take with food',
      refills: 0,
      category: selectedMed.category
    };
    
    setMedications([...medications, newMedication]);
    checkInteractions([...medications, newMedication]);
    setSearchQuery('');
  };

  const removeMedication = (id: string) => {
    const updatedMeds = medications.filter(med => med.id !== id);
    setMedications(updatedMeds);
    checkInteractions(updatedMeds);
  };

  const updateMedication = (id: string, field: string, value: string | number) => {
    const updatedMeds = medications.map(med => 
      med.id === id ? { ...med, [field]: value } : med
    );
    setMedications(updatedMeds);
    checkInteractions(updatedMeds);
  };

  const checkInteractions = (meds: Medication[]) => {
    // Mock interaction checking
    const mockInteractions: DrugInteraction[] = [];
    
    if (meds.some(m => m.name === 'Lisinopril') && meds.some(m => m.name === 'Atorvastatin')) {
      mockInteractions.push({
        severity: 'moderate',
        description: 'Monitor for increased risk of muscle toxicity',
        medications: ['Lisinopril', 'Atorvastatin']
      });
    }
    
    setInteractions(mockInteractions);
  };

  const handlePatientSelect = (patient: Patient) => {
    setCurrentPatient(patient);
    onPatientSelect(patient);
    setShowPatientSelector(false);
    toast.success(`Patient selected: ${patient.first_name || ''} ${patient.last_name || ''}`);
  };

  const savePrescription = () => {
    if (!currentPatient) {
      toast.error('Please select a patient first');
      return;
    }
    
    console.log('Saving prescription...', {
      patient: currentPatient,
      medications,
      notes: prescriptionNotes,
      prescriber: user
    });
    
    toast.success('Prescription saved successfully!');
  };

  const sendPrescription = () => {
    if (!currentPatient) {
      toast.error('Please select a patient first');
      return;
    }
    
    if (medications.length === 0) {
      toast.error('Please add at least one medication');
      return;
    }
    
    console.log('Sending prescription...', {
      patient: currentPatient,
      medications,
      notes: prescriptionNotes,
      prescriber: user
    });
    
    toast.success('Prescription sent to pharmacy!');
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
              <Pill className="w-6 h-6 text-cb-600" />
              Prescription Writer
            </h1>
            <p className="text-muted-foreground">
              Create and manage prescriptions for patients
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={savePrescription}>
            <Save className="w-4 h-4 mr-2" />
            Save Draft
          </Button>
          <Button onClick={sendPrescription} disabled={medications.length === 0 || !currentPatient}>
            <Send className="w-4 h-4 mr-2" />
            Send to Pharmacy
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Info & Medication Search */}
        <div className="space-y-6">
          {/* Patient Selection */}
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentPatient ? (
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h3 className="font-semibold">{currentPatient.first_name || ''} {currentPatient.last_name || ''}</h3>
                  <p className="text-sm text-muted-foreground">
                    DOB: {currentPatient.date_of_birth ? new Date(currentPatient.date_of_birth).toLocaleDateString() : 'N/A'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    MRN: {(currentPatient.id || '').substring(0, 8)}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => setShowPatientSelector(true)}
                  >
                    Change Patient
                  </Button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted-foreground mb-2">No patient selected</p>
                  <Button onClick={() => setShowPatientSelector(true)}>
                    Select Patient
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Medication Search */}
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                Add Medication
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search medications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              {searchQuery && (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {filteredMedicationDatabase.map(med => (
                    <div
                      key={med.id}
                      className="p-3 border border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => addMedication(med)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{med.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {med.genericName} {med.strength}
                          </p>
                          <Badge variant="outline" className="text-xs mt-1">
                            {med.category}
                          </Badge>
                        </div>
                        <Plus className="w-4 h-4 text-cb-600" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Drug Interactions */}
          {interactions.length > 0 && (
            <Card className="medical-card border-orange-200 bg-orange-50/50">
              <CardHeader className="medical-header bg-orange-100">
                <CardTitle className="flex items-center gap-2 text-orange-800">
                  <AlertTriangle className="w-5 h-5" />
                  Drug Interactions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {interactions.map((interaction, index) => (
                  <div key={index} className="p-3 bg-white border border-orange-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge 
                        variant={interaction.severity === 'high' ? 'destructive' : 'secondary'}
                        className="text-xs"
                      >
                        {interaction.severity} severity
                      </Badge>
                    </div>
                    <p className="text-sm">{interaction.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Medications: {interaction.medications.join(', ')}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Prescription Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Medications */}
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-cb-600" />
                Prescription Details
                <Badge variant="outline" className="ml-auto">
                  {medications.length} medication{medications.length !== 1 ? 's' : ''}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {medications.length === 0 ? (
                <div className="text-center py-12">
                  <Pill className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-medium mb-2">No medications added</h3>
                  <p className="text-muted-foreground">Search and add medications to create a prescription</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {medications.map((medication, index) => (
                    <motion.div
                      key={medication.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      variants={cardVariants}
                      className="p-4 border border-border rounded-lg space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{medication.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {medication.genericName} • {medication.strength} • {medication.form}
                          </p>
                          <Badge variant="outline" className="text-xs mt-1">
                            {medication.category}
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMedication(medication.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <Label htmlFor={`quantity-${medication.id}`}>Quantity</Label>
                          <Input
                            id={`quantity-${medication.id}`}
                            value={medication.quantity}
                            onChange={(e) => updateMedication(medication.id, 'quantity', e.target.value)}
                            placeholder="30"
                          />
                        </div>
                        <div>
                          <Label htmlFor={`dosage-${medication.id}`}>Dosage</Label>
                          <Input
                            id={`dosage-${medication.id}`}
                            value={medication.dosage}
                            onChange={(e) => updateMedication(medication.id, 'dosage', e.target.value)}
                            placeholder="1"
                          />
                        </div>
                        <div>
                          <Label htmlFor={`frequency-${medication.id}`}>Frequency</Label>
                          <Select
                            value={medication.frequency}
                            onValueChange={(value) => updateMedication(medication.id, 'frequency', value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Once daily">Once daily</SelectItem>
                              <SelectItem value="Twice daily">Twice daily</SelectItem>
                              <SelectItem value="Three times daily">Three times daily</SelectItem>
                              <SelectItem value="Four times daily">Four times daily</SelectItem>
                              <SelectItem value="Every 4 hours">Every 4 hours</SelectItem>
                              <SelectItem value="Every 6 hours">Every 6 hours</SelectItem>
                              <SelectItem value="Every 8 hours">Every 8 hours</SelectItem>
                              <SelectItem value="As needed">As needed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor={`refills-${medication.id}`}>Refills</Label>
                          <Select
                            value={medication.refills.toString()}
                            onValueChange={(value) => updateMedication(medication.id, 'refills', parseInt(value))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0">0</SelectItem>
                              <SelectItem value="1">1</SelectItem>
                              <SelectItem value="2">2</SelectItem>
                              <SelectItem value="3">3</SelectItem>
                              <SelectItem value="4">4</SelectItem>
                              <SelectItem value="5">5</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor={`duration-${medication.id}`}>Duration</Label>
                          <Input
                            id={`duration-${medication.id}`}
                            value={medication.duration}
                            onChange={(e) => updateMedication(medication.id, 'duration', e.target.value)}
                            placeholder="30 days"
                          />
                        </div>
                        <div>
                          <Label htmlFor={`instructions-${medication.id}`}>Instructions</Label>
                          <Input
                            id={`instructions-${medication.id}`}
                            value={medication.instructions}
                            onChange={(e) => updateMedication(medication.id, 'instructions', e.target.value)}
                            placeholder="Take with food"
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Additional Notes */}
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cb-600" />
                Additional Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Add any additional notes or instructions for the pharmacist..."
                value={prescriptionNotes}
                onChange={(e) => setPrescriptionNotes(e.target.value)}
                className="min-h-24"
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Patient Selection Dialog */}
      <Dialog open={showPatientSelector} onOpenChange={setShowPatientSelector}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Select Patient
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search patients by name or MRN..."
                value={patientSearchQuery}
                onChange={(e) => setPatientSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
              {filteredPatients.map((patient) => {
                try {
                  const initials = `${patient.first_name?.[0] || ''}${patient.last_name?.[0] || ''}`;
                  return (
                  <motion.div
                    key={patient.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="p-4 border border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handlePatientSelect(patient)}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-cb-100 text-cb-800 font-medium">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <h3 className="font-semibold">
                          {patient.first_name || ''} {patient.last_name || ''}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          MRN: {(patient.id || '').substring(0, 8)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          DOB: {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                  );
                } catch (error) {
                  console.error('Error rendering patient:', patient, error);
                  return null;
                }
              })}
            </div>

            {filteredPatients.length === 0 && (
              <div className="text-center py-8">
                <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-medium mb-2">No patients found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search criteria
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}