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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { 
  AlertTriangle, 
  AlertCircle, 
  Bell, 
  Clock, 
  User, 
  CheckCircle2,
  Plus,
  Search,
  Filter
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface PatientAlert {
  id: string;
  patient_id: string;
  patient_name: string;
  room_number?: string;
  alert_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  requires_immediate_attention: boolean;
  status: 'active' | 'acknowledged' | 'resolved';
  created_at: string;
  created_by: string;
  acknowledged_at?: string;
  acknowledged_by?: string;
  acknowledgment_notes?: string;
}

interface PatientAlertsProps {
  user: any;
  systemStatus?: any;
}

export function PatientAlerts({ user, systemStatus }: PatientAlertsProps) {
  const [alerts, setAlerts] = useState<PatientAlert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<PatientAlert | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active');
  const [showAcknowledgeModal, setShowAcknowledgeModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [acknowledgmentNotes, setAcknowledgmentNotes] = useState('');

  // New alert form state
  const [newAlert, setNewAlert] = useState({
    patient_name: '',
    alert_type: '',
    severity: 'medium' as const,
    message: '',
    requires_immediate_attention: false
  });

  // Fetch alerts
  const fetchAlerts = async () => {
    try {
      setIsLoading(true);
      
      // In demo mode, use mock data
      if (systemStatus?.mode === 'demo') {
        const mockAlerts: PatientAlert[] = [
          {
            id: 'A001',
            patient_id: 'P001',
            patient_name: 'John Smith',
            room_number: '101A',
            alert_type: 'Fall Risk',
            severity: 'high',
            message: 'Patient has history of falls and is currently on sedating medications',
            requires_immediate_attention: true,
            status: 'active',
            created_at: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
            created_by: 'Dr. Johnson'
          },
          {
            id: 'A002',
            patient_id: 'P002',
            patient_name: 'Maria Garcia',
            room_number: '102B',
            alert_type: 'Vital Sign Alert',
            severity: 'critical',
            message: 'Blood pressure elevated: 180/110 mmHg. Requires immediate attention.',
            requires_immediate_attention: true,
            status: 'active',
            created_at: new Date(Date.now() - 30 * 60000).toISOString(),
            created_by: 'Nurse Sarah'
          },
          {
            id: 'A003',
            patient_id: 'P003',
            patient_name: 'David Wilson',
            room_number: '103A',
            alert_type: 'Medication Allergy',
            severity: 'medium',
            message: 'Patient is allergic to Penicillin. Please check all prescribed medications.',
            requires_immediate_attention: false,
            status: 'acknowledged',
            created_at: new Date(Date.now() - 24 * 60 * 60000).toISOString(),
            created_by: 'Dr. Martinez',
            acknowledged_at: new Date(Date.now() - 20 * 60 * 60000).toISOString(),
            acknowledged_by: user.first_name || 'Nurse',
            acknowledgment_notes: 'Noted and updated medication chart'
          }
        ];
        setAlerts(mockAlerts);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
      toast.error('Failed to fetch patient alerts');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleAcknowledgeAlert = async () => {
    if (!selectedAlert) return;

    try {
      setIsLoading(true);

      // In demo mode, simulate acknowledgment
      if (systemStatus?.mode === 'demo') {
        setAlerts(prev => 
          prev.map(alert => 
            alert.id === selectedAlert.id 
              ? {
                  ...alert,
                  status: 'acknowledged' as const,
                  acknowledged_at: new Date().toISOString(),
                  acknowledged_by: user.first_name || 'Nurse',
                  acknowledgment_notes: acknowledgmentNotes
                }
              : alert
          )
        );
        
        toast.success('Alert acknowledged successfully');
        setShowAcknowledgeModal(false);
        setSelectedAlert(null);
        setAcknowledgmentNotes('');
      }
    } catch (error) {
      console.error('Error acknowledging alert:', error);
      toast.error('Failed to acknowledge alert');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAlert = async () => {
    try {
      setIsLoading(true);

      // In demo mode, simulate creation
      if (systemStatus?.mode === 'demo') {
        const newAlertData: PatientAlert = {
          id: `A${Date.now()}`,
          patient_id: `P${Date.now()}`,
          patient_name: newAlert.patient_name,
          alert_type: newAlert.alert_type,
          severity: newAlert.severity,
          message: newAlert.message,
          requires_immediate_attention: newAlert.requires_immediate_attention,
          status: 'active',
          created_at: new Date().toISOString(),
          created_by: user.first_name || 'Nurse'
        };

        setAlerts(prev => [newAlertData, ...prev]);
        
        toast.success('Alert created successfully');
        setShowCreateModal(false);
        setNewAlert({
          patient_name: '',
          alert_type: '',
          severity: 'medium',
          message: '',
          requires_immediate_attention: false
        });
      }
    } catch (error) {
      console.error('Error creating alert:', error);
      toast.error('Failed to create alert');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         alert.alert_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         alert.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === 'all' || alert.severity === severityFilter;
    const matchesStatus = statusFilter === 'all' || alert.status === statusFilter;
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'status-critical';
      case 'high': return 'status-urgent';
      case 'medium': return 'status-routine';
      case 'low': return 'status-completed';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      case 'high': return <AlertCircle className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  const formatTimeAgo = (timeString: string) => {
    const now = new Date();
    const time = new Date(timeString);
    const diffMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffMinutes < 60) {
      return `${diffMinutes} minutes ago`;
    } else if (diffMinutes < 1440) {
      return `${Math.floor(diffMinutes / 60)} hours ago`;
    } else {
      return `${Math.floor(diffMinutes / 1440)} days ago`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2>Patient Safety Alerts</h2>
          <p className="text-muted-foreground">
            Monitor and manage patient safety alerts and notifications
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Alert
        </Button>
      </div>

      {/* Filters */}
      <Card className="medical-card">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search alerts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="acknowledged">Acknowledged</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severity</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <div className="grid gap-4">
        <AnimatePresence>
          {filteredAlerts.map((alert, index) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`medical-card ${alert.severity === 'critical' ? 'border-red-200 bg-red-50/30' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-2 rounded-lg ${
                        alert.severity === 'critical' ? 'bg-red-100' : 
                        alert.severity === 'high' ? 'bg-orange-100' : 'bg-muted'
                      }`}>
                        {getSeverityIcon(alert.severity)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3>{alert.alert_type}</h3>
                          <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                            {alert.severity}
                          </Badge>
                          {alert.requires_immediate_attention && (
                            <Badge variant="outline" className="status-urgent">
                              Immediate
                            </Badge>
                          )}
                          <Badge variant="outline" className={
                            alert.status === 'active' ? 'status-routine' :
                            alert.status === 'acknowledged' ? 'status-completed' : 'bg-gray-100'
                          }>
                            {alert.status}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                          <div>
                            <p className="text-sm text-muted-foreground">Patient</p>
                            <p>{alert.patient_name}</p>
                            {alert.room_number && (
                              <p className="text-sm text-muted-foreground">Room {alert.room_number}</p>
                            )}
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Created By</p>
                            <p>{alert.created_by}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Created</p>
                            <p>{formatTimeAgo(alert.created_at)}</p>
                          </div>
                        </div>

                        <p className="text-sm mb-3">{alert.message}</p>

                        {alert.status === 'acknowledged' && alert.acknowledged_by && (
                          <div className="p-3 bg-green-50 rounded-lg">
                            <div className="flex items-center gap-2 text-sm">
                              <CheckCircle2 className="w-4 h-4 text-green-600" />
                              <span className="text-green-800">
                                Acknowledged by {alert.acknowledged_by} • {formatTimeAgo(alert.acknowledged_at!)}
                              </span>
                            </div>
                            {alert.acknowledgment_notes && (
                              <p className="text-sm text-green-700 mt-1">{alert.acknowledgment_notes}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      {alert.status === 'active' && (
                        <Button
                          onClick={() => {
                            setSelectedAlert(alert);
                            setShowAcknowledgeModal(true);
                          }}
                          size="sm"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Acknowledge Alert Modal */}
      <Dialog open={showAcknowledgeModal} onOpenChange={setShowAcknowledgeModal}>
        <DialogContent className="max-w-md" aria-describedby="acknowledge-alert-description">
          <DialogHeader>
            <DialogTitle>Acknowledge Alert</DialogTitle>
            <DialogDescription id="acknowledge-alert-description">
              Acknowledge this patient safety alert and add any relevant notes.
            </DialogDescription>
          </DialogHeader>
          
          {selectedAlert && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4>{selectedAlert.alert_type}</h4>
                <p className="text-sm text-muted-foreground">{selectedAlert.patient_name}</p>
                <p className="text-sm mt-2">{selectedAlert.message}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ack-notes">Acknowledgment Notes</Label>
                <Textarea
                  id="ack-notes"
                  value={acknowledgmentNotes}
                  onChange={(e) => setAcknowledgmentNotes(e.target.value)}
                  placeholder="Enter any notes about how this alert was addressed..."
                  rows={3}
                />
              </div>

              <Separator />

              <div className="flex gap-3">
                <Button
                  onClick={handleAcknowledgeAlert}
                  disabled={isLoading}
                  className="flex-1"
                >
                  {isLoading ? 'Acknowledging...' : 'Acknowledge Alert'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAcknowledgeModal(false);
                    setSelectedAlert(null);
                    setAcknowledgmentNotes('');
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

      {/* Create Alert Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-md" aria-describedby="create-alert-description">
          <DialogHeader>
            <DialogTitle>Create New Alert</DialogTitle>
            <DialogDescription id="create-alert-description">
              Create a new patient safety alert to notify the care team.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="patient-name">Patient Name</Label>
              <Input
                id="patient-name"
                value={newAlert.patient_name}
                onChange={(e) => setNewAlert(prev => ({ ...prev, patient_name: e.target.value }))}
                placeholder="Enter patient name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="alert-type">Alert Type</Label>
              <Input
                id="alert-type"
                value={newAlert.alert_type}
                onChange={(e) => setNewAlert(prev => ({ ...prev, alert_type: e.target.value }))}
                placeholder="e.g., Fall Risk, Medication Allergy"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="severity">Severity</Label>
              <Select 
                value={newAlert.severity} 
                onValueChange={(value: any) => setNewAlert(prev => ({ ...prev, severity: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Alert Message</Label>
              <Textarea
                id="message"
                value={newAlert.message}
                onChange={(e) => setNewAlert(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Describe the alert details..."
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="immediate"
                checked={newAlert.requires_immediate_attention}
                onChange={(e) => setNewAlert(prev => ({ ...prev, requires_immediate_attention: e.target.checked }))}
                className="rounded border-gray-300"
              />
              <Label htmlFor="immediate" className="text-sm">
                Requires immediate attention
              </Label>
            </div>

            <Separator />

            <div className="flex gap-3">
              <Button
                onClick={handleCreateAlert}
                disabled={isLoading || !newAlert.patient_name || !newAlert.alert_type || !newAlert.message}
                className="flex-1"
              >
                {isLoading ? 'Creating...' : 'Create Alert'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewAlert({
                    patient_name: '',
                    alert_type: '',
                    severity: 'medium',
                    message: '',
                    requires_immediate_attention: false
                  });
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Empty State */}
      {filteredAlerts.length === 0 && !isLoading && (
        <Card className="medical-card">
          <CardContent className="p-8 text-center">
            <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3>No alerts found</h3>
            <p className="text-muted-foreground">
              {searchQuery || severityFilter !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your filters' 
                : 'No patient safety alerts at this time'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}