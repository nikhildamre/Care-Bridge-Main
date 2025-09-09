import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { 
  Plus, 
  Trash2, 
  Search, 
  AlertTriangle, 
  Pill,
  Save,
  Send,
  Printer,
  QrCode
} from "lucide-react";

interface Medication {
  id: string;
  name: string;
  genericName?: string;
  strength: string;
  form: string;
  route: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  quantity: string;
  refills: number;
  isGenericAllowed: boolean;
}

interface PrescriptionFormProps {
  patientId: string;
  patientName: string;
  patientAllergies?: string[];
  onSave?: (prescription: any) => void;
  onSend?: (prescription: any) => void;
  onPrint?: (prescription: any) => void;
  initialMedications?: Medication[];
}

export function PrescriptionForm({
  patientId,
  patientName,
  patientAllergies = [],
  onSave,
  onSend,
  onPrint,
  initialMedications = []
}: PrescriptionFormProps) {
  const [medications, setMedications] = useState<Medication[]>(
    initialMedications.length > 0 ? initialMedications : [{
      id: '1',
      name: '',
      genericName: '',
      strength: '',
      form: '',
      route: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
      quantity: '',
      refills: 0,
      isGenericAllowed: true
    }]
  );
  
  const [prescriptionNotes, setPrescriptionNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Mock drug database for autocomplete
  const commonMedications = [
    { name: 'Amoxicillin', genericName: 'Amoxicillin', strength: '500mg', form: 'Capsule' },
    { name: 'Lisinopril', genericName: 'Lisinopril', strength: '10mg', form: 'Tablet' },
    { name: 'Metformin', genericName: 'Metformin', strength: '500mg', form: 'Tablet' },
    { name: 'Atorvastatin', genericName: 'Atorvastatin', strength: '20mg', form: 'Tablet' },
    { name: 'Omeprazole', genericName: 'Omeprazole', strength: '20mg', form: 'Capsule' },
    { name: 'Amlodipine', genericName: 'Amlodipine', strength: '5mg', form: 'Tablet' },
    { name: 'Metoprolol', genericName: 'Metoprolol', strength: '50mg', form: 'Tablet' },
    { name: 'Hydrochlorothiazide', genericName: 'HCTZ', strength: '25mg', form: 'Tablet' }
  ];

  const frequencies = [
    'Once daily', 'Twice daily', 'Three times daily', 'Four times daily',
    'Every 4 hours', 'Every 6 hours', 'Every 8 hours', 'Every 12 hours',
    'As needed', 'Before meals', 'After meals', 'At bedtime'
  ];

  const routes = [
    'Oral', 'Topical', 'Intravenous', 'Intramuscular', 'Subcutaneous',
    'Inhalation', 'Sublingual', 'Rectal', 'Ophthalmic', 'Otic'
  ];

  const durations = [
    '3 days', '5 days', '7 days', '10 days', '14 days', '21 days', '30 days',
    '60 days', '90 days', 'Until finished', 'As needed', 'Ongoing'
  ];

  const addMedication = () => {
    const newMedication: Medication = {
      id: Date.now().toString(),
      name: '',
      genericName: '',
      strength: '',
      form: '',
      route: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
      quantity: '',
      refills: 0,
      isGenericAllowed: true
    };
    setMedications([...medications, newMedication]);
  };

  const removeMedication = (id: string) => {
    setMedications(medications.filter(med => med.id !== id));
  };

  const updateMedication = (id: string, field: keyof Medication, value: any) => {
    setMedications(medications.map(med => 
      med.id === id ? { ...med, [field]: value } : med
    ));
  };

  const selectMedication = (medIndex: number, selectedMed: any) => {
    updateMedication(medications[medIndex].id, 'name', selectedMed.name);
    updateMedication(medications[medIndex].id, 'genericName', selectedMed.genericName);
    updateMedication(medications[medIndex].id, 'strength', selectedMed.strength);
    updateMedication(medications[medIndex].id, 'form', selectedMed.form);
    setSearchTerm('');
  };

  const checkAllergies = (medicationName: string) => {
    return patientAllergies.some(allergy => 
      medicationName.toLowerCase().includes(allergy.toLowerCase()) ||
      allergy.toLowerCase().includes(medicationName.toLowerCase())
    );
  };

  const handleSave = () => {
    const prescription = {
      patientId,
      medications: medications.filter(med => med.name.trim() !== ''),
      notes: prescriptionNotes,
      prescribedAt: new Date().toISOString(),
      status: 'draft'
    };
    onSave?.(prescription);
  };

  const handleSend = () => {
    const prescription = {
      patientId,
      medications: medications.filter(med => med.name.trim() !== ''),
      notes: prescriptionNotes,
      prescribedAt: new Date().toISOString(),
      status: 'sent'
    };
    onSend?.(prescription);
  };

  const handlePrint = () => {
    const prescription = {
      patientId,
      patientName,
      medications: medications.filter(med => med.name.trim() !== ''),
      notes: prescriptionNotes,
      prescribedAt: new Date().toISOString(),
      status: 'printed'
    };
    onPrint?.(prescription);
  };

  return (
    <div className="space-y-6">
      <Card className="medical-card">
        <CardHeader className="medical-header">
          <CardTitle className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-cb-600" />
            New Prescription for {patientName}
          </CardTitle>
          {patientAllergies.length > 0 && (
            <div className="flex items-center gap-2 mt-2">
              <AlertTriangle className="w-4 h-4 text-warning" />
              <span className="text-sm font-medium">Known Allergies:</span>
              <div className="flex flex-wrap gap-1">
                {patientAllergies.map((allergy, index) => (
                  <Badge key={index} variant="destructive" className="text-xs">
                    {allergy}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-6">
          {medications.map((medication, index) => (
            <Card key={medication.id} className="border border-border">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Medication {index + 1}</h4>
                  {medications.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeMedication(medication.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                {checkAllergies(medication.name) && medication.name && (
                  <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
                    <div className="flex items-center gap-2 text-destructive">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="font-medium text-sm">Allergy Warning</span>
                    </div>
                    <p className="text-sm text-destructive/80 mt-1">
                      Patient has a known allergy that may interact with this medication.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`medication-${medication.id}`}>Medication Name *</Label>
                    <div className="relative">
                      <Input
                        id={`medication-${medication.id}`}
                        value={medication.name}
                        onChange={(e) => {
                          updateMedication(medication.id, 'name', e.target.value);
                          setSearchTerm(e.target.value);
                        }}
                        placeholder="Start typing medication name..."
                        className={checkAllergies(medication.name) && medication.name ? 'border-destructive' : ''}
                      />
                      {searchTerm && (
                        <div className="absolute top-full left-0 right-0 bg-popover border border-border rounded-md shadow-lg z-10 max-h-40 overflow-y-auto">
                          {commonMedications
                            .filter(med => med.name.toLowerCase().includes(searchTerm.toLowerCase()))
                            .map((med, medIndex) => (
                              <button
                                key={medIndex}
                                className="w-full text-left px-3 py-2 hover:bg-accent text-sm"
                                onClick={() => selectMedication(index, med)}
                              >
                                <div className="font-medium">{med.name}</div>
                                <div className="text-muted-foreground text-xs">
                                  {med.genericName} - {med.strength} {med.form}
                                </div>
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`strength-${medication.id}`}>Strength *</Label>
                    <Input
                      id={`strength-${medication.id}`}
                      value={medication.strength}
                      onChange={(e) => updateMedication(medication.id, 'strength', e.target.value)}
                      placeholder="e.g., 500mg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`form-${medication.id}`}>Form</Label>
                    <Input
                      id={`form-${medication.id}`}
                      value={medication.form}
                      onChange={(e) => updateMedication(medication.id, 'form', e.target.value)}
                      placeholder="e.g., Tablet, Capsule"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`route-${medication.id}`}>Route</Label>
                    <Select
                      value={medication.route}
                      onValueChange={(value) => updateMedication(medication.id, 'route', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select route" />
                      </SelectTrigger>
                      <SelectContent>
                        {routes.map((route) => (
                          <SelectItem key={route} value={route}>{route}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`dosage-${medication.id}`}>Dosage *</Label>
                    <Input
                      id={`dosage-${medication.id}`}
                      value={medication.dosage}
                      onChange={(e) => updateMedication(medication.id, 'dosage', e.target.value)}
                      placeholder="e.g., 1 tablet"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`frequency-${medication.id}`}>Frequency *</Label>
                    <Select
                      value={medication.frequency}
                      onValueChange={(value) => updateMedication(medication.id, 'frequency', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        {frequencies.map((freq) => (
                          <SelectItem key={freq} value={freq}>{freq}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`duration-${medication.id}`}>Duration</Label>
                    <Select
                      value={medication.duration}
                      onValueChange={(value) => updateMedication(medication.id, 'duration', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent>
                        {durations.map((duration) => (
                          <SelectItem key={duration} value={duration}>{duration}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`quantity-${medication.id}`}>Quantity</Label>
                    <Input
                      id={`quantity-${medication.id}`}
                      value={medication.quantity}
                      onChange={(e) => updateMedication(medication.id, 'quantity', e.target.value)}
                      placeholder="e.g., 30"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`refills-${medication.id}`}>Refills</Label>
                    <Select
                      value={medication.refills.toString()}
                      onValueChange={(value) => updateMedication(medication.id, 'refills', parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[0, 1, 2, 3, 4, 5].map((num) => (
                          <SelectItem key={num} value={num.toString()}>{num}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`instructions-${medication.id}`}>Instructions for Patient</Label>
                  <Textarea
                    id={`instructions-${medication.id}`}
                    value={medication.instructions}
                    onChange={(e) => updateMedication(medication.id, 'instructions', e.target.value)}
                    placeholder="Special instructions, warnings, or notes for the patient..."
                    rows={2}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={`generic-${medication.id}`}
                    checked={medication.isGenericAllowed}
                    onChange={(e) => updateMedication(medication.id, 'isGenericAllowed', e.target.checked)}
                    className="rounded border-border"
                  />
                  <Label htmlFor={`generic-${medication.id}`} className="text-sm">
                    Generic substitution allowed
                  </Label>
                </div>
              </CardContent>
            </Card>
          ))}

          <Button
            variant="outline"
            onClick={addMedication}
            className="w-full border-dashed"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Another Medication
          </Button>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="prescription-notes">Additional Notes</Label>
            <Textarea
              id="prescription-notes"
              value={prescriptionNotes}
              onChange={(e) => setPrescriptionNotes(e.target.value)}
              placeholder="Any additional notes or instructions for the pharmacy or patient..."
              rows={3}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-4">
            <Button onClick={handleSave} variant="outline" className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              Save Draft
            </Button>
            <Button onClick={handleSend} className="flex-1">
              <Send className="w-4 h-4 mr-2" />
              Send to Pharmacy
            </Button>
            <Button onClick={handlePrint} variant="outline" className="flex-1">
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            <Button variant="outline" className="flex-1">
              <QrCode className="w-4 h-4 mr-2" />
              QR Code
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}