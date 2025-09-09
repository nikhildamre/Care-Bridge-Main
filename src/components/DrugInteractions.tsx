import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Alert, AlertDescription } from "./ui/alert";
import { Separator } from "./ui/separator";
import { Textarea } from "./ui/textarea";
import { toast } from "sonner@2.0.3";
import { 
  AlertTriangle,
  XCircle,
  AlertCircle,
  Info,
  Search,
  Plus,
  FileText,
  RefreshCw,
  ArrowLeft,
  Pill,
  User,
  Calendar,
  Shield,
  Target,
  BookOpen,
  Database,
  Zap,
  Eye,
  Filter
} from "lucide-react";
import { cardVariants } from '../utils/animations';

interface DrugInteractionsProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

interface DrugInteraction {
  id: string;
  drug1_name: string;
  drug1_generic: string;
  drug2_name: string;
  drug2_generic: string;
  severity: 'major' | 'moderate' | 'minor';
  interaction_type: string;
  mechanism: string;
  clinical_effects: string;
  management: string;
  onset: 'rapid' | 'delayed' | 'not-specified';
  documentation: 'excellent' | 'good' | 'fair' | 'poor';
  evidence_level: string;
  last_updated: string;
}

interface PatientAlert {
  id: string;
  patient_id: string;
  patient_name: string;
  interactions: DrugInteraction[];
  alert_date: string;
  status: 'active' | 'acknowledged' | 'overridden';
  acknowledged_by?: string;
  override_reason?: string;
  pharmacist_notes?: string;
}

interface InteractionCheck {
  medications: string[];
  patient_id?: string;
  results: DrugInteraction[];
  check_date: string;
  checked_by: string;
}

const mockInteractions: DrugInteraction[] = [
  {
    id: 'INT001',
    drug1_name: 'Warfarin',
    drug1_generic: 'warfarin sodium',
    drug2_name: 'Aspirin',
    drug2_generic: 'acetylsalicylic acid',
    severity: 'major',
    interaction_type: 'Pharmacodynamic',
    mechanism: 'Additive anticoagulant effects',
    clinical_effects: 'Increased risk of bleeding, especially gastrointestinal and intracranial hemorrhage',
    management: 'Monitor INR closely. Consider alternative analgesic. If combination necessary, use lowest effective dose and monitor for bleeding.',
    onset: 'delayed',
    documentation: 'excellent',
    evidence_level: 'Level 1',
    last_updated: '2024-01-10T00:00:00Z'
  },
  {
    id: 'INT002',
    drug1_name: 'Metformin',
    drug1_generic: 'metformin hydrochloride',
    drug2_name: 'Contrast Dye (Iodinated)',
    drug2_generic: 'iodinated contrast media',
    severity: 'major',
    interaction_type: 'Pharmacokinetic',
    mechanism: 'Contrast-induced nephropathy may reduce metformin clearance',
    clinical_effects: 'Increased risk of lactic acidosis due to metformin accumulation',
    management: 'Discontinue metformin 48 hours before and after contrast procedure. Monitor renal function.',
    onset: 'delayed',
    documentation: 'good',
    evidence_level: 'Level 2',
    last_updated: '2024-01-08T00:00:00Z'
  },
  {
    id: 'INT003',
    drug1_name: 'Simvastatin',
    drug1_generic: 'simvastatin',
    drug2_name: 'Clarithromycin',
    drug2_generic: 'clarithromycin',
    severity: 'major',
    interaction_type: 'Pharmacokinetic',
    mechanism: 'CYP3A4 inhibition increases simvastatin exposure',
    clinical_effects: 'Increased risk of myopathy and rhabdomyolysis',
    management: 'Avoid combination if possible. If necessary, suspend statin therapy during antibiotic course.',
    onset: 'rapid',
    documentation: 'excellent',
    evidence_level: 'Level 1',
    last_updated: '2024-01-05T00:00:00Z'
  },
  {
    id: 'INT004',
    drug1_name: 'Lisinopril',
    drug1_generic: 'lisinopril',
    drug2_name: 'Ibuprofen',
    drug2_generic: 'ibuprofen',
    severity: 'moderate',
    interaction_type: 'Pharmacodynamic',
    mechanism: 'NSAIDs may reduce ACE inhibitor effectiveness',
    clinical_effects: 'Decreased antihypertensive effect, potential for renal function deterioration',
    management: 'Monitor blood pressure and renal function. Consider alternative analgesic.',
    onset: 'delayed',
    documentation: 'good',
    evidence_level: 'Level 2',
    last_updated: '2024-01-03T00:00:00Z'
  }
];

const mockPatientAlerts: PatientAlert[] = [
  {
    id: 'ALERT001',
    patient_id: 'PAT001',
    patient_name: 'Sarah Johnson',
    interactions: [mockInteractions[0]],
    alert_date: '2024-01-15T09:00:00Z',
    status: 'active'
  },
  {
    id: 'ALERT002',
    patient_id: 'PAT002',
    patient_name: 'Michael Chen',
    interactions: [mockInteractions[1]],
    alert_date: '2024-01-14T14:30:00Z',
    status: 'acknowledged',
    acknowledged_by: 'Pharmacist001',
    pharmacist_notes: 'Patient educated about timing of metformin discontinuation before procedure'
  }
];

export function DrugInteractions({ user, patients, onNavigate, onBack, systemStatus }: DrugInteractionsProps) {
  const [selectedTab, setSelectedTab] = useState('checker');
  const [interactions, setInteractions] = useState<DrugInteraction[]>(mockInteractions);
  const [patientAlerts, setPatientAlerts] = useState<PatientAlert[]>(mockPatientAlerts);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [selectedInteraction, setSelectedInteraction] = useState<DrugInteraction | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<PatientAlert | null>(null);
  const [showInteractionDetails, setShowInteractionDetails] = useState(false);
  const [showAlertDetails, setShowAlertDetails] = useState(false);
  const [loading, setLoading] = useState(false);

  // Interaction checker state
  const [checkerMeds, setCheckerMeds] = useState<string[]>(['']);
  const [selectedPatient, setSelectedPatient] = useState('no-patient');
  const [checkResults, setCheckResults] = useState<DrugInteraction[]>([]);
  const [showResults, setShowResults] = useState(false);

  // Alert management state
  const [alertForm, setAlertForm] = useState({
    action: 'no-action',
    notes: '',
    override_reason: ''
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'major': return 'status-critical';
      case 'moderate': return 'status-urgent';
      case 'minor': return 'bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'major': return <XCircle className="w-4 h-4" />;
      case 'moderate': return <AlertTriangle className="w-4 h-4" />;
      case 'minor': return <AlertCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getDocumentationColor = (documentation: string) => {
    switch (documentation) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'fair': return 'text-orange-600';
      case 'poor': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const handleAddMedication = () => {
    setCheckerMeds([...checkerMeds, '']);
  };

  const handleRemoveMedication = (index: number) => {
    if (checkerMeds.length > 1) {
      setCheckerMeds(checkerMeds.filter((_, i) => i !== index));
    }
  };

  const handleMedicationChange = (index: number, value: string) => {
    const newMeds = [...checkerMeds];
    newMeds[index] = value;
    setCheckerMeds(newMeds);
  };

  const handleCheckInteractions = () => {
    setLoading(true);
    
    // Simulate interaction checking
    setTimeout(() => {
      const validMeds = checkerMeds.filter(med => med.trim() !== '');
      if (validMeds.length < 2) {
        toast.warning('Please enter at least 2 medications to check for interactions');
        setLoading(false);
        return;
      }

      // Mock interaction checking logic
      const foundInteractions = interactions.filter(interaction => {
        return validMeds.some(med => 
          interaction.drug1_name.toLowerCase().includes(med.toLowerCase()) ||
          interaction.drug1_generic.toLowerCase().includes(med.toLowerCase())
        ) && validMeds.some(med => 
          interaction.drug2_name.toLowerCase().includes(med.toLowerCase()) ||
          interaction.drug2_generic.toLowerCase().includes(med.toLowerCase())
        );
      });

      setCheckResults(foundInteractions);
      setShowResults(true);
      setLoading(false);

      if (foundInteractions.length === 0) {
        toast.success('No significant drug interactions found');
      } else {
        toast.warning(`Found ${foundInteractions.length} potential interaction(s)`);
      }
    }, 1500);
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setPatientAlerts(prev =>
      prev.map(alert =>
        alert.id === alertId
          ? { ...alert, status: 'acknowledged' as const, acknowledged_by: user.id }
          : alert
      )
    );
    toast.success('Alert acknowledged');
  };

  const handleOverrideAlert = (alertId: string, reason: string, notes: string) => {
    setPatientAlerts(prev =>
      prev.map(alert =>
        alert.id === alertId
          ? { 
              ...alert, 
              status: 'overridden' as const, 
              acknowledged_by: user.id,
              override_reason: reason,
              pharmacist_notes: notes
            }
          : alert
      )
    );
    toast.success('Alert overridden with documentation');
  };

  const filteredInteractions = interactions.filter(interaction => {
    const matchesSearch = interaction.drug1_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         interaction.drug2_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         interaction.drug1_generic.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         interaction.drug2_generic.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = filterSeverity === 'all' || interaction.severity === filterSeverity;
    
    return matchesSearch && matchesSeverity;
  });

  const activeAlerts = patientAlerts.filter(alert => alert.status === 'active').length;
  const majorInteractions = interactions.filter(int => int.severity === 'major').length;
  const moderateInteractions = interactions.filter(int => int.severity === 'moderate').length;
  const totalInteractions = interactions.length;

  const statCards = [
    { title: "Active Alerts", value: activeAlerts, icon: AlertTriangle, color: "red" },
    { title: "Major Interactions", value: majorInteractions, icon: XCircle, color: "red" },
    { title: "Moderate Interactions", value: moderateInteractions, icon: AlertTriangle, color: "orange" },
    { title: "Total Database", value: totalInteractions, icon: Database, color: "blue" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
          >
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="flex items-center gap-3">
                  <AlertTriangle className="w-7 h-7 text-primary" />
                  <span>Drug Interactions</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Check medication interactions and manage safety alerts
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => toast.success('Updating interaction database...')}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Update Database
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              custom={index}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              whileHover={{ scale: 1.02, y: -2 }}
            >
              <Card className="medical-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 bg-${stat.color}-100 dark:bg-${stat.color}-900/20 rounded-lg flex items-center justify-center`}>
                      <stat.icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Critical Alerts */}
        {activeAlerts > 0 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              You have {activeAlerts} active drug interaction alert(s) requiring attention.
            </AlertDescription>
          </Alert>
        )}

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="checker">Interaction Checker</TabsTrigger>
            <TabsTrigger value="alerts">Patient Alerts</TabsTrigger>
            <TabsTrigger value="database">Interaction Database</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="checker" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  Drug Interaction Checker
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Patient (Optional)</Label>
                      <Select value={selectedPatient} onValueChange={setSelectedPatient}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select patient or check without patient" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="no-patient">No patient selected</SelectItem>
                          {patients.map((patient) => (
                            <SelectItem key={patient.id} value={patient.id}>
                              {patient.firstName} {patient.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label>Medications</Label>
                        <Button type="button" variant="outline" size="sm" onClick={handleAddMedication}>
                          <Plus className="w-4 h-4 mr-1" />
                          Add Medication
                        </Button>
                      </div>
                      
                      {checkerMeds.map((med, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            placeholder="Enter medication name"
                            value={med}
                            onChange={(e) => handleMedicationChange(index, e.target.value)}
                          />
                          {checkerMeds.length > 1 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveMedication(index)}
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>

                    <Button 
                      onClick={handleCheckInteractions} 
                      disabled={loading}
                      className="w-full"
                    >
                      {loading ? 'Checking Interactions...' : 'Check for Interactions'}
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium">Quick Tips</h4>
                    <div className="space-y-3 text-sm">
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Info className="w-4 h-4 text-blue-600" />
                          <span className="font-medium text-blue-800">Search Tips</span>
                        </div>
                        <ul className="space-y-1 text-blue-700">
                          <li>• Use generic or brand names</li>
                          <li>• Check both new and existing medications</li>
                          <li>• Include supplements and OTC drugs</li>
                        </ul>
                      </div>

                      <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="w-4 h-4 text-orange-600" />
                          <span className="font-medium text-orange-800">Remember</span>
                        </div>
                        <ul className="space-y-1 text-orange-700">
                          <li>• Consider patient-specific factors</li>
                          <li>• Review dosing and timing</li>
                          <li>• Document any overrides</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Results Section */}
                <AnimatePresence>
                  {showResults && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4"
                    >
                      <Separator />
                      <div>
                        <h4 className="font-medium mb-4">Interaction Results</h4>
                        {checkResults.length === 0 ? (
                          <div className="text-center py-8">
                            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-green-800">No Interactions Found</h3>
                            <p className="text-green-600">The checked medications appear to be safe to use together.</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {checkResults.map((interaction) => (
                              <Card key={interaction.id} className="border-l-4 border-l-red-500">
                                <CardContent className="p-4">
                                  <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-2">
                                        {getSeverityIcon(interaction.severity)}
                                        <Badge variant="outline" className={getSeverityColor(interaction.severity)}>
                                          {interaction.severity.toUpperCase()}
                                        </Badge>
                                        <span className="text-sm text-muted-foreground">
                                          {interaction.interaction_type}
                                        </span>
                                      </div>
                                      <h4 className="font-medium">
                                        {interaction.drug1_name} + {interaction.drug2_name}
                                      </h4>
                                      <p className="text-sm text-muted-foreground mt-1">
                                        {interaction.clinical_effects}
                                      </p>
                                      <p className="text-sm font-medium mt-2">
                                        Management: {interaction.management}
                                      </p>
                                    </div>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedInteraction(interaction);
                                        setShowInteractionDetails(true);
                                      }}
                                    >
                                      <Eye className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-primary" />
                  Patient Interaction Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {patientAlerts.map((alert) => (
                    <Card key={alert.id} className={`border-l-4 ${alert.status === 'active' ? 'border-l-red-500' : alert.status === 'acknowledged' ? 'border-l-yellow-500' : 'border-l-gray-500'}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <User className="w-4 h-4" />
                              <span className="font-medium">{alert.patient_name}</span>
                              <Badge variant="outline" className={
                                alert.status === 'active' ? 'status-critical' :
                                alert.status === 'acknowledged' ? 'status-urgent' :
                                'bg-gray-50 text-gray-800 border-gray-200'
                              }>
                                {alert.status}
                              </Badge>
                            </div>
                            
                            <div className="space-y-2">
                              {alert.interactions.map((interaction) => (
                                <div key={interaction.id} className="p-3 bg-muted/50 rounded-lg">
                                  <div className="flex items-center gap-2 mb-1">
                                    {getSeverityIcon(interaction.severity)}
                                    <Badge variant="outline" className={getSeverityColor(interaction.severity)}>
                                      {interaction.severity}
                                    </Badge>
                                  </div>
                                  <p className="font-medium">
                                    {interaction.drug1_name} + {interaction.drug2_name}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    {interaction.clinical_effects}
                                  </p>
                                </div>
                              ))}
                            </div>

                            {alert.pharmacist_notes && (
                              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                <p className="text-sm"><strong>Pharmacist Notes:</strong> {alert.pharmacist_notes}</p>
                                {alert.acknowledged_by && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    By: {alert.acknowledged_by}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                          
                          <div className="flex gap-2 ml-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedAlert(alert);
                                setShowAlertDetails(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            {alert.status === 'active' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleAcknowledgeAlert(alert.id)}
                              >
                                Acknowledge
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="database" className="space-y-6">
            <div className="flex gap-4 items-center">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search interactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="major">Major</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="minor">Minor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-primary" />
                  Interaction Database
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Severity</TableHead>
                      <TableHead>Drug Combination</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Clinical Effects</TableHead>
                      <TableHead>Documentation</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInteractions.map((interaction) => (
                      <TableRow key={interaction.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getSeverityIcon(interaction.severity)}
                            <Badge variant="outline" className={getSeverityColor(interaction.severity)}>
                              {interaction.severity}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">
                              {interaction.drug1_name} + {interaction.drug2_name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {interaction.drug1_generic} / {interaction.drug2_generic}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{interaction.interaction_type}</Badge>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm max-w-xs truncate" title={interaction.clinical_effects}>
                            {interaction.clinical_effects}
                          </p>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className={`text-sm font-medium ${getDocumentationColor(interaction.documentation)}`}>
                              {interaction.documentation}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {interaction.evidence_level}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedInteraction(interaction);
                              setShowInteractionDetails(true);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle>Interaction Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Interactions</span>
                    <span className="font-bold">{interactions.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Major Severity</span>
                    <span className="font-bold text-red-600">{majorInteractions}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Moderate Severity</span>
                    <span className="font-bold text-orange-600">{moderateInteractions}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Minor Severity</span>
                    <span className="font-bold text-yellow-600">
                      {interactions.filter(int => int.severity === 'minor').length}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span>Active Patient Alerts</span>
                    <span className="font-bold text-red-600">{activeAlerts}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle>Documentation Quality</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {['excellent', 'good', 'fair', 'poor'].map((level) => {
                    const count = interactions.filter(int => int.documentation === level).length;
                    const percentage = ((count / interactions.length) * 100).toFixed(1);
                    return (
                      <div key={level} className="flex justify-between items-center">
                        <div>
                          <span className={`font-medium ${getDocumentationColor(level)}`}>
                            {level.charAt(0).toUpperCase() + level.slice(1)}
                          </span>
                          <p className="text-sm text-muted-foreground">{percentage}%</p>
                        </div>
                        <span className="font-bold">{count}</span>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Interaction Details Dialog */}
      <Dialog open={showInteractionDetails} onOpenChange={setShowInteractionDetails}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Drug Interaction Details - {selectedInteraction?.drug1_name} + {selectedInteraction?.drug2_name}
            </DialogTitle>
          </DialogHeader>
          {selectedInteraction && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Badge variant="outline" className={getSeverityColor(selectedInteraction.severity)}>
                  {getSeverityIcon(selectedInteraction.severity)}
                  <span className="ml-1">{selectedInteraction.severity.toUpperCase()}</span>
                </Badge>
                <Badge variant="outline">{selectedInteraction.interaction_type}</Badge>
                <Badge variant="outline" className={getDocumentationColor(selectedInteraction.documentation)}>
                  {selectedInteraction.documentation}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Drug 1</Label>
                  <p className="font-medium">{selectedInteraction.drug1_name}</p>
                  <p className="text-sm text-muted-foreground">{selectedInteraction.drug1_generic}</p>
                </div>
                <div>
                  <Label>Drug 2</Label>
                  <p className="font-medium">{selectedInteraction.drug2_name}</p>
                  <p className="text-sm text-muted-foreground">{selectedInteraction.drug2_generic}</p>
                </div>
              </div>

              <div>
                <Label>Mechanism of Interaction</Label>
                <p className="mt-1 p-3 bg-muted/50 rounded-lg">{selectedInteraction.mechanism}</p>
              </div>

              <div>
                <Label>Clinical Effects</Label>
                <p className="mt-1 p-3 bg-muted/50 rounded-lg">{selectedInteraction.clinical_effects}</p>
              </div>

              <div>
                <Label>Management Recommendations</Label>
                <p className="mt-1 p-3 bg-blue-50 border border-blue-200 rounded-lg font-medium">
                  {selectedInteraction.management}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Onset</Label>
                  <p className="font-medium capitalize">{selectedInteraction.onset}</p>
                </div>
                <div>
                  <Label>Evidence Level</Label>
                  <p className="font-medium">{selectedInteraction.evidence_level}</p>
                </div>
                <div>
                  <Label>Last Updated</Label>
                  <p className="font-medium">
                    {new Date(selectedInteraction.last_updated).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInteractionDetails(false)}>
              Close
            </Button>
            <Button onClick={() => toast.success('Interaction details exported')}>
              <FileText className="w-4 h-4 mr-2" />
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Alert Details Dialog */}
      <Dialog open={showAlertDetails} onOpenChange={setShowAlertDetails}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Patient Alert - {selectedAlert?.patient_name}</DialogTitle>
          </DialogHeader>
          {selectedAlert && (
            <div className="space-y-4">
              <div>
                <Label>Alert Date</Label>
                <p className="font-medium">
                  {new Date(selectedAlert.alert_date).toLocaleDateString()} at{' '}
                  {new Date(selectedAlert.alert_date).toLocaleTimeString()}
                </p>
              </div>

              <div>
                <Label>Status</Label>
                <Badge variant="outline" className={
                  selectedAlert.status === 'active' ? 'status-critical' :
                  selectedAlert.status === 'acknowledged' ? 'status-urgent' :
                  'bg-gray-50 text-gray-800 border-gray-200'
                }>
                  {selectedAlert.status}
                </Badge>
              </div>

              {selectedAlert.status === 'active' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="action">Action</Label>
                    <Select
                      value={alertForm.action}
                      onValueChange={(value) => setAlertForm(prev => ({ ...prev, action: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose action" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="acknowledge">Acknowledge</SelectItem>
                        <SelectItem value="override">Override with Documentation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {alertForm.action === 'override' && (
                    <div className="space-y-2">
                      <Label htmlFor="override_reason">Override Reason</Label>
                      <Textarea
                        id="override_reason"
                        placeholder="Provide clinical justification for override"
                        value={alertForm.override_reason}
                        onChange={(e) => setAlertForm(prev => ({ ...prev, override_reason: e.target.value }))}
                        rows={3}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="notes">Pharmacist Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Additional notes or patient counseling performed"
                      value={alertForm.notes}
                      onChange={(e) => setAlertForm(prev => ({ ...prev, notes: e.target.value }))}
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {selectedAlert.pharmacist_notes && (
                <div>
                  <Label>Previous Notes</Label>
                  <p className="mt-1 p-3 bg-muted/50 rounded-lg">{selectedAlert.pharmacist_notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAlertDetails(false)}>
              Cancel
            </Button>
            {selectedAlert?.status === 'active' && alertForm.action && (
              <Button onClick={() => {
                if (alertForm.action === 'acknowledge') {
                  handleAcknowledgeAlert(selectedAlert.id);
                } else if (alertForm.action === 'override') {
                  handleOverrideAlert(selectedAlert.id, alertForm.override_reason, alertForm.notes);
                }
                setShowAlertDetails(false);
                setAlertForm({ action: '', notes: '', override_reason: '' });
              }}>
                {alertForm.action === 'acknowledge' ? 'Acknowledge Alert' : 'Override Alert'}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}