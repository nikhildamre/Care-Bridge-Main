import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Separator } from "../ui/separator";
import { 
  Users, 
  Clock, 
  ArrowRight, 
  Plus, 
  FileText,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  User
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface ShiftHandoff {
  id: string;
  from_nurse: string;
  from_nurse_name: string;
  to_nurse: string;
  to_nurse_name: string;
  shift_type: 'day' | 'evening' | 'night';
  shift_date: string;
  general_notes: string;
  status: 'pending' | 'accepted' | 'completed';
  created_at: string;
  patient_updates: PatientUpdate[];
}

interface PatientUpdate {
  id: string;
  patient_id: string;
  patient_name: string;
  room_number?: string;
  condition_status: string;
  priority_tasks: string[];
  concerns: string;
  completed_care: string;
}

interface ShiftHandoffProps {
  user: any;
  systemStatus?: any;
}

export function ShiftHandoff({ user, systemStatus }: ShiftHandoffProps) {
  const [handoffs, setHandoffs] = useState<ShiftHandoff[]>([]);
  const [selectedHandoff, setSelectedHandoff] = useState<ShiftHandoff | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);

  // New handoff form state
  const [newHandoff, setNewHandoff] = useState({
    to_nurse: '',
    shift_type: 'evening' as const,
    general_notes: '',
    patient_updates: [] as Array<{
      patient_name: string;
      room_number: string;
      condition_status: string;
      priority_tasks: string;
      concerns: string;
      completed_care: string;
    }>
  });

  // Fetch handoffs
  const fetchHandoffs = async () => {
    try {
      setIsLoading(true);
      
      // In demo mode, use mock data
      if (systemStatus?.mode === 'demo') {
        const mockHandoffs: ShiftHandoff[] = [
          {
            id: 'H001',
            from_nurse: 'N1',
            from_nurse_name: 'Sarah Johnson',
            to_nurse: 'N2',
            to_nurse_name: 'Emily Rodriguez',
            shift_type: 'evening',
            shift_date: new Date().toISOString().split('T')[0],
            general_notes: 'Busy shift with two new admissions. All patients stable except Maria Garcia who needs close monitoring.',
            status: 'completed',
            created_at: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
            patient_updates: [
              {
                id: 'PU001',
                patient_id: 'P001',
                patient_name: 'John Smith',
                room_number: '101A',
                condition_status: 'Stable, recovering well from surgery',
                priority_tasks: ['Pain assessment q4h', 'Ambulation assistance'],
                concerns: 'Mild nausea after pain medication',
                completed_care: 'Vitals taken, medications given, patient education provided'
              },
              {
                id: 'PU002',
                patient_id: 'P002',
                patient_name: 'Maria Garcia',
                room_number: '102B',
                condition_status: 'Critical - elevated BP, requires close monitoring',
                priority_tasks: ['BP monitoring q1h', 'Neuro checks q2h', 'I&O monitoring'],
                concerns: 'Blood pressure remaining elevated despite medications',
                completed_care: 'IV access maintained, medications administered, family updated'
              }
            ]
          },
          {
            id: 'H002',
            from_nurse: 'N3',
            from_nurse_name: 'Michael Chen',
            to_nurse: user.id,
            to_nurse_name: user.first_name || 'Current User',
            shift_type: 'day',
            shift_date: new Date().toISOString().split('T')[0],
            general_notes: 'Night shift was relatively quiet. All patients rested well.',
            status: 'pending',
            created_at: new Date(Date.now() - 30 * 60000).toISOString(),
            patient_updates: [
              {
                id: 'PU003',
                patient_id: 'P003',
                patient_name: 'David Wilson',
                room_number: '103A',
                condition_status: 'Stable, anxiety improved with medication',
                priority_tasks: ['Anxiety assessment', 'Medication compliance'],
                concerns: 'Patient still anxious about upcoming procedure',
                completed_care: 'Administered anxiolytic, provided emotional support'
              }
            ]
          }
        ];
        setHandoffs(mockHandoffs);
      }
    } catch (error) {
      console.error('Error fetching handoffs:', error);
      toast.error('Failed to fetch shift handoffs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHandoffs();
  }, []);

  const handleCreateHandoff = async () => {
    try {
      setIsLoading(true);

      // In demo mode, simulate creation
      if (systemStatus?.mode === 'demo') {
        const handoffData: ShiftHandoff = {
          id: `H${Date.now()}`,
          from_nurse: user.id || 'N1',
          from_nurse_name: user.first_name || 'Current User',
          to_nurse: newHandoff.to_nurse,
          to_nurse_name: 'Next Shift Nurse',
          shift_type: newHandoff.shift_type,
          shift_date: new Date().toISOString().split('T')[0],
          general_notes: newHandoff.general_notes,
          status: 'pending',
          created_at: new Date().toISOString(),
          patient_updates: newHandoff.patient_updates.map((update, index) => ({
            id: `PU${Date.now()}_${index}`,
            patient_id: `P${index + 1}`,
            patient_name: update.patient_name,
            room_number: update.room_number,
            condition_status: update.condition_status,
            priority_tasks: update.priority_tasks.split(',').map(task => task.trim()),
            concerns: update.concerns,
            completed_care: update.completed_care
          }))
        };

        setHandoffs(prev => [handoffData, ...prev]);
        
        toast.success('Shift handoff created successfully');
        setShowCreateModal(false);
        setNewHandoff({
          to_nurse: '',
          shift_type: 'evening',
          general_notes: '',
          patient_updates: []
        });
      }
    } catch (error) {
      console.error('Error creating handoff:', error);
      toast.error('Failed to create shift handoff');
    } finally {
      setIsLoading(false);
    }
  };

  const addPatientUpdate = () => {
    setNewHandoff(prev => ({
      ...prev,
      patient_updates: [
        ...prev.patient_updates,
        {
          patient_name: '',
          room_number: '',
          condition_status: '',
          priority_tasks: '',
          concerns: '',
          completed_care: ''
        }
      ]
    }));
  };

  const updatePatientUpdate = (index: number, field: string, value: string) => {
    setNewHandoff(prev => ({
      ...prev,
      patient_updates: prev.patient_updates.map((update, i) => 
        i === index ? { ...update, [field]: value } : update
      )
    }));
  };

  const removePatientUpdate = (index: number) => {
    setNewHandoff(prev => ({
      ...prev,
      patient_updates: prev.patient_updates.filter((_, i) => i !== index)
    }));
  };

  const getShiftColor = (shiftType: string) => {
    switch (shiftType) {
      case 'day': return 'bg-yellow-100 text-yellow-800';
      case 'evening': return 'bg-orange-100 text-orange-800';
      case 'night': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'status-routine';
      case 'accepted': return 'status-urgent';
      case 'completed': return 'status-completed';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Shift Handoffs</h2>
          <p className="text-muted-foreground">
            Manage shift transitions and patient care continuity
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Handoff
        </Button>
      </div>

      {/* Handoffs List */}
      <div className="grid gap-4">
        <AnimatePresence>
          {handoffs.map((handoff, index) => (
            <motion.div
              key={handoff.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="medical-card cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => {
                      setSelectedHandoff(handoff);
                      setShowViewModal(true);
                    }}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-muted rounded-lg">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className={getShiftColor(handoff.shift_type)}>
                            {handoff.shift_type} shift
                          </Badge>
                          <Badge variant="outline" className={getStatusColor(handoff.status)}>
                            {handoff.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-medium">{handoff.from_nurse_name}</span>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{handoff.to_nurse_name}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {handoff.shift_date} • {handoff.patient_updates.length} patient updates
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{formatDate(handoff.created_at)}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedHandoff(handoff);
                          setShowViewModal(true);
                        }}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>

                  <p className="text-sm line-clamp-2">{handoff.general_notes}</p>

                  <div className="mt-4 pt-3 border-t border-border">
                    <div className="flex flex-wrap gap-2">
                      {handoff.patient_updates.slice(0, 3).map((update) => (
                        <Badge key={update.id} variant="outline" className="text-xs">
                          {update.patient_name}
                        </Badge>
                      ))}
                      {handoff.patient_updates.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{handoff.patient_updates.length - 3} more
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

      {/* Create Handoff Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-background rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-lg font-semibold mb-6">Create Shift Handoff</h3>
              
              <div className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="to-nurse">Receiving Nurse *</Label>
                    <Input
                      id="to-nurse"
                      value={newHandoff.to_nurse}
                      onChange={(e) => setNewHandoff(prev => ({ ...prev, to_nurse: e.target.value }))}
                      placeholder="Enter nurse name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shift-type">Shift Type *</Label>
                    <Select 
                      value={newHandoff.shift_type} 
                      onValueChange={(value: any) => setNewHandoff(prev => ({ ...prev, shift_type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="day">Day Shift</SelectItem>
                        <SelectItem value="evening">Evening Shift</SelectItem>
                        <SelectItem value="night">Night Shift</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input 
                      value={new Date().toLocaleDateString()} 
                      disabled 
                      className="bg-muted"
                    />
                  </div>
                </div>

                {/* General Notes */}
                <div className="space-y-2">
                  <Label htmlFor="general-notes">General Shift Notes *</Label>
                  <Textarea
                    id="general-notes"
                    value={newHandoff.general_notes}
                    onChange={(e) => setNewHandoff(prev => ({ ...prev, general_notes: e.target.value }))}
                    placeholder="Overall shift summary, unit status, important events..."
                    rows={4}
                  />
                </div>

                <Separator />

                {/* Patient Updates */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Patient Updates</h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addPatientUpdate}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Patient
                    </Button>
                  </div>

                  {newHandoff.patient_updates.map((update, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 border border-border rounded-lg space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h5 className="font-medium">Patient {index + 1}</h5>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removePatientUpdate(index)}
                        >
                          Remove
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Patient Name *</Label>
                          <Input
                            value={update.patient_name}
                            onChange={(e) => updatePatientUpdate(index, 'patient_name', e.target.value)}
                            placeholder="Patient name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Room Number</Label>
                          <Input
                            value={update.room_number}
                            onChange={(e) => updatePatientUpdate(index, 'room_number', e.target.value)}
                            placeholder="Room number"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Condition Status *</Label>
                        <Textarea
                          value={update.condition_status}
                          onChange={(e) => updatePatientUpdate(index, 'condition_status', e.target.value)}
                          placeholder="Current condition, stability, key assessment findings..."
                          rows={2}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Priority Tasks *</Label>
                        <Textarea
                          value={update.priority_tasks}
                          onChange={(e) => updatePatientUpdate(index, 'priority_tasks', e.target.value)}
                          placeholder="Tasks for next shift (comma-separated): Vitals q4h, Pain assessment, etc."
                          rows={2}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Concerns/Watch For</Label>
                          <Textarea
                            value={update.concerns}
                            onChange={(e) => updatePatientUpdate(index, 'concerns', e.target.value)}
                            placeholder="Special concerns, things to watch for..."
                            rows={2}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Completed Care</Label>
                          <Textarea
                            value={update.completed_care}
                            onChange={(e) => updatePatientUpdate(index, 'completed_care', e.target.value)}
                            placeholder="Care provided this shift..."
                            rows={2}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {newHandoff.patient_updates.length === 0 && (
                    <div className="text-center py-6 text-muted-foreground">
                      <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No patient updates added yet</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addPatientUpdate}
                        className="mt-2"
                      >
                        Add Your First Patient Update
                      </Button>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex gap-3">
                  <Button
                    onClick={handleCreateHandoff}
                    disabled={isLoading || !newHandoff.to_nurse || !newHandoff.general_notes}
                    className="flex-1"
                  >
                    {isLoading ? 'Creating...' : 'Create Handoff'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowCreateModal(false);
                      setNewHandoff({
                        to_nurse: '',
                        shift_type: 'evening',
                        general_notes: '',
                        patient_updates: []
                      });
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Handoff Modal */}
      <AnimatePresence>
        {showViewModal && selectedHandoff && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-background rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold">Shift Handoff Details</h3>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setShowViewModal(false);
                    setSelectedHandoff(null);
                  }}
                >
                  ×
                </Button>
              </div>
              
              <div className="space-y-6">
                {/* Handoff Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">From</p>
                    <p className="font-medium">{selectedHandoff.from_nurse_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">To</p>
                    <p className="font-medium">{selectedHandoff.to_nurse_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Shift</p>
                    <Badge variant="outline" className={getShiftColor(selectedHandoff.shift_type)}>
                      {selectedHandoff.shift_type}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge variant="outline" className={getStatusColor(selectedHandoff.status)}>
                      {selectedHandoff.status}
                    </Badge>
                  </div>
                </div>

                <Separator />

                {/* General Notes */}
                <div>
                  <h4 className="font-semibold mb-3">General Shift Notes</h4>
                  <p className="whitespace-pre-wrap text-sm">{selectedHandoff.general_notes}</p>
                </div>

                <Separator />

                {/* Patient Updates */}
                <div>
                  <h4 className="font-semibold mb-4">Patient Updates</h4>
                  <div className="space-y-4">
                    {selectedHandoff.patient_updates.map((update, index) => (
                      <Card key={update.id} className="border-l-4 border-l-cb-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h5 className="font-medium">{update.patient_name}</h5>
                              {update.room_number && (
                                <p className="text-sm text-muted-foreground">Room {update.room_number}</p>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-muted-foreground mb-1">Condition Status</p>
                              <p className="text-sm">{update.condition_status}</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-muted-foreground mb-1">Priority Tasks</p>
                              <div className="space-y-1">
                                {update.priority_tasks.map((task, taskIndex) => (
                                  <div key={taskIndex} className="flex items-center gap-2">
                                    <CheckCircle2 className="w-3 h-3 text-muted-foreground" />
                                    <span className="text-sm">{task}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {(update.concerns || update.completed_care) && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                              {update.concerns && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Concerns</p>
                                  <p className="text-sm">{update.concerns}</p>
                                </div>
                              )}
                              {update.completed_care && (
                                <div>
                                  <p className="text-sm font-medium text-muted-foreground mb-1">Completed Care</p>
                                  <p className="text-sm">{update.completed_care}</p>
                                </div>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {handoffs.length === 0 && !isLoading && (
        <Card>
          <CardContent className="p-8 text-center">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No shift handoffs found</h3>
            <p className="text-muted-foreground mb-4">
              Create your first shift handoff to ensure proper patient care continuity
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Handoff
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}