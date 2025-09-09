import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Separator } from "../ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { 
  Pill, 
  Clock, 
  User, 
  CheckCircle2, 
  AlertTriangle,
  Calendar,
  Filter,
  Search,
  Plus,
  X,
  Syringe,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface MedicationAdministration {
  id: string;
  patient_id: string;
  patient_name: string;
  medication_name: string;
  dosage: string;
  route: string;
  scheduled_time: string;
  administered_time?: string;
  status: 'pending' | 'administered' | 'missed' | 'refused';
  administered_by?: string;
  notes?: string;
  reason_for_change?: string;
}

interface MedicationAdministrationProps {
  user: any;
  systemStatus?: any;
}

export function MedicationAdministration({ user, systemStatus }: MedicationAdministrationProps) {
  const [medications, setMedications] = useState<MedicationAdministration[]>([]);
  const [selectedMedication, setSelectedMedication] = useState<MedicationAdministration | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAdministerModal, setShowAdministerModal] = useState(false);
  const [administrationNotes, setAdministrationNotes] = useState('');
  const [reasonForChange, setReasonForChange] = useState('');
  const [actionType, setActionType] = useState<'administer' | 'refuse'>('administer');

  // Fetch pending medications
  const fetchMedications = async () => {
    try {
      setIsLoading(true);
      
      // In demo mode, use mock data
      if (systemStatus?.mode === 'demo') {
        const mockMedications: MedicationAdministration[] = [
          {
            id: 'M001',
            patient_id: 'P001',
            patient_name: 'John Smith',
            medication_name: 'Lisinopril',
            dosage: '10mg',
            route: 'Oral',
            scheduled_time: new Date(Date.now() + 30 * 60000).toISOString(),
            status: 'pending'
          },
          {
            id: 'M002',
            patient_id: 'P002',
            patient_name: 'Maria Garcia',
            medication_name: 'Albuterol',
            dosage: '2 puffs',
            route: 'Inhaled',
            scheduled_time: new Date(Date.now() + 60 * 60000).toISOString(),
            status: 'pending'
          },
          {
            id: 'M003',
            patient_id: 'P001',
            patient_name: 'John Smith',
            medication_name: 'Metformin',
            dosage: '500mg',
            route: 'Oral',
            scheduled_time: new Date(Date.now() - 30 * 60000).toISOString(),
            status: 'administered',
            administered_time: new Date(Date.now() - 25 * 60000).toISOString(),
            administered_by: user.first_name || 'Nurse'
          },
          {
            id: 'M004',
            patient_id: 'P003',
            patient_name: 'David Wilson',
            medication_name: 'Insulin',
            dosage: '10 units',
            route: 'Subcutaneous',
            scheduled_time: new Date(Date.now() + 15 * 60000).toISOString(),
            status: 'pending'
          },
          {
            id: 'M005',
            patient_id: 'P002',
            patient_name: 'Maria Garcia',
            medication_name: 'Atorvastatin',
            dosage: '20mg',
            route: 'Oral',
            scheduled_time: new Date(Date.now() - 60 * 60000).toISOString(),
            status: 'refused',
            notes: 'Patient refused due to nausea'
          }
        ];
        setMedications(mockMedications);
      }
    } catch (error) {
      console.error('Error fetching medications:', error);
      toast.error('Failed to fetch medications');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMedications();
  }, []);

  const handleAdministerMedication = async () => {
    if (!selectedMedication) return;

    try {
      setIsLoading(true);

      // In demo mode, simulate administration
      if (systemStatus?.mode === 'demo') {
        setMedications(prev => 
          prev.map(med => 
            med.id === selectedMedication.id 
              ? {
                  ...med,
                  status: actionType === 'administer' ? 'administered' as const : 'refused' as const,
                  administered_time: actionType === 'administer' ? new Date().toISOString() : undefined,
                  administered_by: actionType === 'administer' ? user.first_name || 'Nurse' : undefined,
                  notes: administrationNotes,
                  reason_for_change: reasonForChange
                }
              : med
          )
        );
        
        toast.success(actionType === 'administer' ? 'Medication administered successfully' : 'Medication marked as refused');
        setShowAdministerModal(false);
        setSelectedMedication(null);
        setAdministrationNotes('');
        setReasonForChange('');
        setActionType('administer');
      }
    } catch (error) {
      console.error('Error processing medication:', error);
      toast.error('Failed to update medication status');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredMedications = medications.filter(med => {
    const matchesSearch = med.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         med.medication_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || med.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'status-routine';
      case 'administered': return 'status-completed';
      case 'missed': return 'status-urgent';
      case 'refused': return 'status-critical';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const isOverdue = (scheduledTime: string) => {
    return new Date(scheduledTime) < new Date();
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const pendingCount = medications.filter(med => med.status === 'pending').length;
  const overdueCount = medications.filter(med => med.status === 'pending' && isOverdue(med.scheduled_time)).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2>Medication Administration</h2>
          <p className="text-muted-foreground">
            Manage and track medication administration for your patients
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setStatusFilter('pending')} variant="outline">
            <Pill className="w-4 h-4 mr-2" />
            Pending ({pendingCount})
          </Button>
          {overdueCount > 0 && (
            <Button 
              onClick={() => setStatusFilter('pending')} 
              variant="destructive"
              size="sm"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              {overdueCount} Overdue
            </Button>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-xl">{pendingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Administered</p>
                <p className="text-xl">{medications.filter(med => med.status === 'administered').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-xl">{overdueCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <X className="w-4 h-4 text-red-600" />
              <div>
                <p className="text-sm text-muted-foreground">Refused</p>
                <p className="text-xl">{medications.filter(med => med.status === 'refused').length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="medical-card">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by patient or medication..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'pending', 'administered', 'refused', 'missed'].map((status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? 'default' : 'outline'}
                  onClick={() => setStatusFilter(status)}
                  size="sm"
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Medications List */}
      <div className="grid gap-4">
        <AnimatePresence>
          {filteredMedications.map((medication, index) => (
            <motion.div
              key={medication.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`medical-card ${isOverdue(medication.scheduled_time) && medication.status === 'pending' ? 'border-red-200 bg-red-50/50' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-muted rounded-lg">
                        <Pill className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                          <h3>{medication.medication_name}</h3>
                          <Badge variant="outline" className={getStatusColor(medication.status)}>
                            {medication.status}
                          </Badge>
                          {isOverdue(medication.scheduled_time) && medication.status === 'pending' && (
                            <Badge variant="outline" className="status-urgent">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              Overdue
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Patient</p>
                            <p>{medication.patient_name}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Dosage</p>
                            <p>{medication.dosage}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Route</p>
                            <p>{medication.route}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Scheduled</p>
                            <p>{formatTime(medication.scheduled_time)}</p>
                          </div>
                        </div>
                        {medication.administered_time && (
                          <div className="mt-3 p-3 bg-green-50 rounded-lg">
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle2 className="w-4 h-4 text-green-600" />
                              <span className="text-green-800">
                                Administered at {formatTime(medication.administered_time)} by {medication.administered_by}
                              </span>
                            </div>
                            {medication.notes && (
                              <p className="text-sm text-green-700 mt-1">{medication.notes}</p>
                            )}
                          </div>
                        )}
                        {medication.status === 'refused' && (
                          <div className="mt-3 p-3 bg-red-50 rounded-lg">
                            <div className="flex items-center gap-2 text-sm">
                              <X className="w-4 h-4 text-red-600" />
                              <span className="text-red-800">Medication refused by patient</span>
                            </div>
                            {medication.notes && (
                              <p className="text-sm text-red-700 mt-1">Reason: {medication.notes}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {medication.status === 'pending' && (
                        <>
                          <Button
                            onClick={() => {
                              setSelectedMedication(medication);
                              setActionType('administer');
                              setShowAdministerModal(true);
                            }}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Syringe className="w-4 h-4 mr-2" />
                            Administer
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedMedication(medication);
                              setActionType('refuse');
                              setReasonForChange('Patient refused medication');
                              setShowAdministerModal(true);
                            }}
                          >
                            <X className="w-4 h-4 mr-2" />
                            Mark Refused
                          </Button>
                        </>
                      )}
                      {medication.status === 'administered' && (
                        <Badge variant="outline" className="status-completed">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Completed
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Administer Medication Modal */}
      <Dialog open={showAdministerModal} onOpenChange={setShowAdministerModal}>
        <DialogContent className="max-w-lg" aria-describedby="administer-medication-description">
          <DialogHeader>
            <DialogTitle>
              {actionType === 'administer' ? 'Administer Medication' : 'Mark Medication as Refused'}
            </DialogTitle>
            <DialogDescription id="administer-medication-description">
              {actionType === 'administer' 
                ? `Record medication administration for ${selectedMedication?.patient_name}`
                : `Mark medication as refused for ${selectedMedication?.patient_name}`
              }
            </DialogDescription>
          </DialogHeader>
          
          {selectedMedication && (
            <div className="space-y-4">
              {/* Medication Details */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-2 rounded-lg ${actionType === 'administer' ? 'bg-green-100' : 'bg-red-100'}`}>
                    {actionType === 'administer' ? 
                      <Syringe className="w-5 h-5 text-green-600" /> : 
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    }
                  </div>
                  <div>
                    <h4>{selectedMedication.medication_name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedMedication.patient_name} • {selectedMedication.dosage} {selectedMedication.route}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Scheduled Time</p>
                    <p>{formatTime(selectedMedication.scheduled_time)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Current Time</p>
                    <p>{formatTime(new Date().toISOString())}</p>
                  </div>
                </div>

                {isOverdue(selectedMedication.scheduled_time) && (
                  <div className="mt-3 p-2 bg-orange-100 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-orange-800">
                      <AlertTriangle className="w-4 h-4" />
                      <span>This medication is overdue</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Administration Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">
                  {actionType === 'administer' ? 'Administration Notes' : 'Refusal Notes'}
                </Label>
                <Textarea
                  id="notes"
                  value={administrationNotes}
                  onChange={(e) => setAdministrationNotes(e.target.value)}
                  placeholder={
                    actionType === 'administer' 
                      ? "Enter any notes about the administration..."
                      : "Enter the reason for refusal..."
                  }
                  rows={3}
                />
              </div>

              {/* Reason for Delay (if overdue) */}
              {isOverdue(selectedMedication.scheduled_time) && actionType === 'administer' && (
                <div className="space-y-2">
                  <Label htmlFor="reason">Reason for Delay</Label>
                  <Textarea
                    id="reason"
                    value={reasonForChange}
                    onChange={(e) => setReasonForChange(e.target.value)}
                    placeholder="Explain why the medication was administered late..."
                    rows={2}
                  />
                </div>
              )}

              {/* Administration Checklist for critical medications */}
              {actionType === 'administer' && (selectedMedication.medication_name.toLowerCase().includes('insulin') || 
                selectedMedication.medication_name.toLowerCase().includes('warfarin')) && (
                <div className="p-4 border rounded-lg">
                  <h4>Safety Checklist</h4>
                  <div className="space-y-2 mt-2">
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm">Verified patient identity</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm">Checked medication against order</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm">Confirmed dosage and route</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm">Patient counseled on medication</span>
                    </label>
                  </div>
                </div>
              )}

              <Separator />

              <div className="flex gap-3">
                <Button
                  onClick={handleAdministerMedication}
                  disabled={isLoading}
                  className={`flex-1 ${actionType === 'administer' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                  variant={actionType === 'administer' ? 'default' : 'destructive'}
                >
                  {isLoading ? 'Recording...' : 
                   actionType === 'administer' ? 'Confirm Administration' : 'Confirm Refusal'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAdministerModal(false);
                    setSelectedMedication(null);
                    setAdministrationNotes('');
                    setReasonForChange('');
                    setActionType('administer');
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Empty State */}
      {filteredMedications.length === 0 && !isLoading && (
        <Card className="medical-card">
          <CardContent className="p-8 text-center">
            <Pill className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3>No medications found</h3>
            <p className="text-muted-foreground">
              {searchQuery || statusFilter !== 'all' 
                ? 'Try adjusting your filters' 
                : 'No medications scheduled for administration'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}