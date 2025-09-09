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
  Pill,
  CheckCircle,
  Clock,
  AlertTriangle,
  User,
  Calendar,
  FileText,
  Search,
  Filter,
  RefreshCw,
  ArrowLeft,
  Package,
  PrinterIcon,
  Scan,
  Eye,
  Plus,
  Minus,
  Shield,
  Target,
  Activity,
  Truck
} from "lucide-react";
import { cardVariants } from '../utils/animations';

interface MedicationDispensingProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

interface Prescription {
  id: string;
  rx_number: string;
  patient_id: string;
  patient_name: string;
  patient_dob: string;
  prescriber_name: string;
  medication_name: string;
  generic_name: string;
  strength: string;
  dosage_form: string;
  quantity_prescribed: number;
  quantity_dispensed: number;
  days_supply: number;
  sig: string; // directions for use
  refills_remaining: number;
  date_prescribed: string;
  date_filled: string;
  date_dispensed?: string;
  status: 'pending' | 'ready' | 'dispensed' | 'picked-up' | 'returned' | 'on-hold';
  priority: 'routine' | 'urgent' | 'stat';
  insurance_coverage: boolean;
  copay_amount: number;
  ndc_number: string;
  lot_number: string;
  expiration_date: string;
  counseling_required: boolean;
  counseling_completed: boolean;
  dispensed_by?: string;
  verified_by?: string;
  notes: string;
}

interface DispensingLog {
  id: string;
  prescription_id: string;
  action: 'filled' | 'verified' | 'dispensed' | 'returned' | 'counseled';
  performed_by: string;
  timestamp: string;
  notes?: string;
}

const mockPrescriptions: Prescription[] = [
  {
    id: 'RX001',
    rx_number: 'RX2024001',
    patient_id: 'PAT001',
    patient_name: 'Sarah Johnson',
    patient_dob: '1985-06-15',
    prescriber_name: 'Dr. Emily Smith',
    medication_name: 'Amoxicillin 500mg Capsules',
    generic_name: 'Amoxicillin',
    strength: '500mg',
    dosage_form: 'Capsule',
    quantity_prescribed: 30,
    quantity_dispensed: 30,
    days_supply: 10,
    sig: 'Take 1 capsule by mouth three times daily with food',
    refills_remaining: 0,
    date_prescribed: '2024-01-15',
    date_filled: '2024-01-15T10:30:00Z',
    status: 'ready',
    priority: 'routine',
    insurance_coverage: true,
    copay_amount: 10.00,
    ndc_number: '12345-678-90',
    lot_number: 'LOT123456',
    expiration_date: '2024-12-31',
    counseling_required: true,
    counseling_completed: false,
    verified_by: 'PharmacistRPh001',
    notes: ''
  },
  {
    id: 'RX002',
    rx_number: 'RX2024002',
    patient_id: 'PAT002',
    patient_name: 'Michael Chen',
    patient_dob: '1972-03-22',
    prescriber_name: 'Dr. James Wilson',
    medication_name: 'Metformin 1000mg Tablets',
    generic_name: 'Metformin Hydrochloride',
    strength: '1000mg',
    dosage_form: 'Tablet',
    quantity_prescribed: 90,
    quantity_dispensed: 0,
    days_supply: 30,
    sig: 'Take 1 tablet by mouth twice daily with meals',
    refills_remaining: 5,
    date_prescribed: '2024-01-15',
    date_filled: '',
    status: 'pending',
    priority: 'routine',
    insurance_coverage: true,
    copay_amount: 5.00,
    ndc_number: '98765-432-10',
    lot_number: '',
    expiration_date: '',
    counseling_required: false,
    counseling_completed: false,
    notes: ''
  },
  {
    id: 'RX003',
    rx_number: 'RX2024003',
    patient_id: 'PAT003',
    patient_name: 'Emma Davis',
    patient_dob: '1990-11-08',
    prescriber_name: 'Dr. Sarah Brown',
    medication_name: 'Ibuprofen 600mg Tablets',
    generic_name: 'Ibuprofen',
    strength: '600mg',
    dosage_form: 'Tablet',
    quantity_prescribed: 60,
    quantity_dispensed: 60,
    days_supply: 20,
    sig: 'Take 1 tablet by mouth every 8 hours as needed for pain',
    refills_remaining: 2,
    date_prescribed: '2024-01-14',
    date_filled: '2024-01-14T15:45:00Z',
    date_dispensed: '2024-01-15T09:15:00Z',
    status: 'picked-up',
    priority: 'urgent',
    insurance_coverage: false,
    copay_amount: 0,
    ndc_number: '11111-222-33',
    lot_number: 'LOT789012',
    expiration_date: '2025-06-30',
    counseling_required: true,
    counseling_completed: true,
    dispensed_by: 'PharmTech001',
    verified_by: 'PharmacistRPh001',
    notes: 'Patient educated on potential GI side effects'
  }
];

const mockDispensingLogs: DispensingLog[] = [
  {
    id: 'LOG001',
    prescription_id: 'RX001',
    action: 'filled',
    performed_by: 'PharmTech001',
    timestamp: '2024-01-15T10:30:00Z'
  },
  {
    id: 'LOG002',
    prescription_id: 'RX001',
    action: 'verified',
    performed_by: 'PharmacistRPh001',
    timestamp: '2024-01-15T10:45:00Z'
  },
  {
    id: 'LOG003',
    prescription_id: 'RX003',
    action: 'dispensed',
    performed_by: 'PharmTech001',
    timestamp: '2024-01-15T09:15:00Z'
  },
  {
    id: 'LOG004',
    prescription_id: 'RX003',
    action: 'counseled',
    performed_by: 'PharmacistRPh001',
    timestamp: '2024-01-15T09:20:00Z',
    notes: 'Discussed proper dosing and side effects'
  }
];

export function MedicationDispensing({ user, patients, onNavigate, onBack, systemStatus }: MedicationDispensingProps) {
  const [selectedTab, setSelectedTab] = useState('queue');
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(mockPrescriptions);
  const [dispensingLogs, setDispensingLogs] = useState<DispensingLog[]>(mockDispensingLogs);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [showPrescriptionDetails, setShowPrescriptionDetails] = useState(false);
  const [showDispenseDialog, setShowDispenseDialog] = useState(false);
  const [showCounselingDialog, setShowCounselingDialog] = useState(false);
  const [loading, setLoading] = useState(false);

  const [dispenseForm, setDispenseForm] = useState({
    quantity_dispensed: '',
    lot_number: '',
    expiration_date: '',
    notes: ''
  });

  const [counselingForm, setCounselingForm] = useState({
    counseling_notes: '',
    patient_questions: '',
    additional_instructions: ''
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-50 text-orange-800 border-orange-200';
      case 'ready': return 'status-routine';
      case 'dispensed': return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'picked-up': return 'status-completed';
      case 'returned': return 'bg-gray-50 text-gray-800 border-gray-200';
      case 'on-hold': return 'bg-yellow-50 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'ready': return <Package className="w-4 h-4" />;
      case 'dispensed': return <Truck className="w-4 h-4" />;
      case 'picked-up': return <CheckCircle className="w-4 h-4" />;
      case 'returned': return <ArrowLeft className="w-4 h-4" />;
      case 'on-hold': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'stat': return 'status-critical';
      case 'urgent': return 'status-urgent';
      case 'routine': return 'status-routine';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const handleFillPrescription = (prescriptionId: string) => {
    setPrescriptions(prev =>
      prev.map(rx =>
        rx.id === prescriptionId
          ? {
              ...rx,
              status: 'ready' as const,
              date_filled: new Date().toISOString(),
              quantity_dispensed: rx.quantity_prescribed
            }
          : rx
      )
    );

    // Add log entry
    const newLog: DispensingLog = {
      id: `LOG${Date.now()}`,
      prescription_id: prescriptionId,
      action: 'filled',
      performed_by: user.id,
      timestamp: new Date().toISOString()
    };
    setDispensingLogs(prev => [newLog, ...prev]);

    toast.success('Prescription filled and ready for verification');
  };

  const handleDispensePrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPrescription) return;

    setLoading(true);

    setPrescriptions(prev =>
      prev.map(rx =>
        rx.id === selectedPrescription.id
          ? {
              ...rx,
              status: 'dispensed' as const,
              date_dispensed: new Date().toISOString(),
              quantity_dispensed: parseInt(dispenseForm.quantity_dispensed) || rx.quantity_prescribed,
              lot_number: dispenseForm.lot_number,
              expiration_date: dispenseForm.expiration_date,
              dispensed_by: user.id,
              notes: dispenseForm.notes
            }
          : rx
      )
    );

    // Add log entry
    const newLog: DispensingLog = {
      id: `LOG${Date.now()}`,
      prescription_id: selectedPrescription.id,
      action: 'dispensed',
      performed_by: user.id,
      timestamp: new Date().toISOString(),
      notes: dispenseForm.notes
    };
    setDispensingLogs(prev => [newLog, ...prev]);

    setDispenseForm({
      quantity_dispensed: '',
      lot_number: '',
      expiration_date: '',
      notes: ''
    });
    setShowDispenseDialog(false);
    setSelectedPrescription(null);
    setLoading(false);

    toast.success('Medication dispensed successfully');
  };

  const handleCounseling = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPrescription) return;

    setLoading(true);

    setPrescriptions(prev =>
      prev.map(rx =>
        rx.id === selectedPrescription.id
          ? {
              ...rx,
              counseling_completed: true,
              status: 'picked-up' as const,
              notes: rx.notes + (rx.notes ? '\n' : '') + `Counseling: ${counselingForm.counseling_notes}`
            }
          : rx
      )
    );

    // Add log entry
    const newLog: DispensingLog = {
      id: `LOG${Date.now()}`,
      prescription_id: selectedPrescription.id,
      action: 'counseled',
      performed_by: user.id,
      timestamp: new Date().toISOString(),
      notes: counselingForm.counseling_notes
    };
    setDispensingLogs(prev => [newLog, ...prev]);

    setCounselingForm({
      counseling_notes: '',
      patient_questions: '',
      additional_instructions: ''
    });
    setShowCounselingDialog(false);
    setSelectedPrescription(null);
    setLoading(false);

    toast.success('Patient counseling completed');
  };

  const filteredPrescriptions = prescriptions.filter(rx => {
    const matchesSearch = rx.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         rx.rx_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         rx.medication_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || rx.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || rx.priority === filterPriority;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const pendingRx = prescriptions.filter(rx => rx.status === 'pending').length;
  const readyRx = prescriptions.filter(rx => rx.status === 'ready').length;
  const dispensedToday = prescriptions.filter(rx => 
    rx.date_dispensed && new Date(rx.date_dispensed).toDateString() === new Date().toDateString()
  ).length;
  const counselingRequired = prescriptions.filter(rx => 
    rx.counseling_required && !rx.counseling_completed && ['dispensed', 'ready'].includes(rx.status)
  ).length;

  const statCards = [
    { title: "Pending Fill", value: pendingRx, icon: Clock, color: "orange" },
    { title: "Ready for Pickup", value: readyRx, icon: Package, color: "blue" },
    { title: "Dispensed Today", value: dispensedToday, icon: CheckCircle, color: "green" },
    { title: "Counseling Required", value: counselingRequired, icon: AlertTriangle, color: "red" }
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
                  <Pill className="w-7 h-7 text-primary" />
                  <span>Medication Dispensing</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Fill prescriptions, dispense medications, and provide patient counseling
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => toast.success('Scanning prescription...')}>
                <Scan className="w-4 h-4 mr-2" />
                Scan Rx
              </Button>
              <Button variant="outline" onClick={() => toast.success('Refreshing queue...')}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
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
        {counselingRequired > 0 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {counselingRequired} prescription(s) require patient counseling before pickup.
            </AlertDescription>
          </Alert>
        )}

        {/* Filters */}
        <div className="flex gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search prescriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="ready">Ready</SelectItem>
              <SelectItem value="dispensed">Dispensed</SelectItem>
              <SelectItem value="picked-up">Picked Up</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="stat">STAT</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="routine">Routine</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="queue">Dispensing Queue</TabsTrigger>
            <TabsTrigger value="ready">Ready for Pickup</TabsTrigger>
            <TabsTrigger value="completed">Completed Today</TabsTrigger>
            <TabsTrigger value="logs">Dispensing Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="queue" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Pill className="w-5 h-5 text-primary" />
                  Prescription Queue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Priority</TableHead>
                      <TableHead>Rx Number</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Medication</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Prescriber</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPrescriptions.filter(rx => ['pending', 'ready'].includes(rx.status)).map((rx) => (
                      <TableRow key={rx.id}>
                        <TableCell>
                          <Badge variant="outline" className={getPriorityColor(rx.priority)}>
                            {rx.priority.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{rx.rx_number}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(rx.date_prescribed).toLocaleDateString()}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{rx.patient_name}</p>
                            <p className="text-sm text-muted-foreground">
                              DOB: {new Date(rx.patient_dob).toLocaleDateString()}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{rx.medication_name}</p>
                            <p className="text-sm text-muted-foreground">{rx.strength}</p>
                            <p className="text-sm text-muted-foreground">{rx.dosage_form}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{rx.quantity_prescribed}</p>
                            <p className="text-sm text-muted-foreground">{rx.days_supply} days</p>
                            <p className="text-sm text-muted-foreground">{rx.refills_remaining} refills</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{rx.prescriber_name}</p>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(rx.status)}
                            <Badge variant="outline" className={getStatusColor(rx.status)}>
                              {rx.status}
                            </Badge>
                          </div>
                          {rx.counseling_required && (
                            <div className="mt-1">
                              <Badge variant="outline" className="status-urgent">
                                Counseling Required
                              </Badge>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedPrescription(rx);
                                setShowPrescriptionDetails(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            {rx.status === 'pending' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleFillPrescription(rx.id)}
                              >
                                <Package className="w-4 h-4" />
                              </Button>
                            )}
                            {rx.status === 'ready' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedPrescription(rx);
                                  setDispenseForm({
                                    quantity_dispensed: rx.quantity_prescribed.toString(),
                                    lot_number: '',
                                    expiration_date: '',
                                    notes: ''
                                  });
                                  setShowDispenseDialog(true);
                                }}
                              >
                                <Truck className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toast.success(`Printing label for ${rx.rx_number}`)}
                            >
                              <PrinterIcon className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ready" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredPrescriptions.filter(rx => rx.status === 'ready' || rx.status === 'dispensed').map((rx) => (
                <motion.div
                  key={rx.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                >
                  <Card className="medical-card">
                    <CardHeader className="medical-header">
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <Pill className="w-5 h-5 text-primary" />
                          {rx.rx_number}
                        </CardTitle>
                        <div className="flex gap-2">
                          <Badge variant="outline" className={getStatusColor(rx.status)}>
                            {rx.status}
                          </Badge>
                          {rx.priority !== 'routine' && (
                            <Badge variant="outline" className={getPriorityColor(rx.priority)}>
                              {rx.priority.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="font-medium text-lg">{rx.patient_name}</p>
                        <p className="text-sm text-muted-foreground">DOB: {new Date(rx.patient_dob).toLocaleDateString()}</p>
                      </div>

                      <Separator />

                      <div>
                        <p className="font-medium">{rx.medication_name}</p>
                        <p className="text-sm text-muted-foreground">{rx.strength} {rx.dosage_form}</p>
                        <p className="text-sm text-muted-foreground">Qty: {rx.quantity_dispensed} ({rx.days_supply} days supply)</p>
                      </div>

                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-sm font-medium">Directions:</p>
                        <p className="text-sm">{rx.sig}</p>
                      </div>

                      {rx.counseling_required && !rx.counseling_completed && (
                        <Alert>
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            Patient counseling required before dispensing
                          </AlertDescription>
                        </Alert>
                      )}

                      <div className="flex gap-2">
                        {rx.status === 'ready' && (
                          <Button
                            onClick={() => {
                              setSelectedPrescription(rx);
                              setDispenseForm({
                                quantity_dispensed: rx.quantity_prescribed.toString(),
                                lot_number: '',
                                expiration_date: '',
                                notes: ''
                              });
                              setShowDispenseDialog(true);
                            }}
                            className="flex-1"
                          >
                            <Truck className="w-4 h-4 mr-2" />
                            Dispense
                          </Button>
                        )}
                        {rx.counseling_required && rx.status === 'dispensed' && !rx.counseling_completed && (
                          <Button
                            onClick={() => {
                              setSelectedPrescription(rx);
                              setShowCounselingDialog(true);
                            }}
                            className="flex-1"
                          >
                            <User className="w-4 h-4 mr-2" />
                            Counseling
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          onClick={() => toast.success(`Printing label for ${rx.rx_number}`)}
                        >
                          <PrinterIcon className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="completed" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>Completed Today</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredPrescriptions.filter(rx => 
                    rx.status === 'picked-up' && 
                    rx.date_dispensed && 
                    new Date(rx.date_dispensed).toDateString() === new Date().toDateString()
                  ).map((rx) => (
                    <div key={rx.id} className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">{rx.rx_number}</p>
                          <p className="text-sm text-muted-foreground">{rx.patient_name}</p>
                          <p className="text-sm text-muted-foreground">{rx.medication_name}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">Completed</p>
                        <p className="text-sm text-muted-foreground">
                          {rx.date_dispensed && new Date(rx.date_dispensed).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        {rx.counseling_completed && (
                          <p className="text-xs text-green-600">Counseling completed</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>Dispensing Activity Log</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Prescription</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Performed By</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dispensingLogs.map((log) => {
                      const rx = prescriptions.find(p => p.id === log.prescription_id);
                      return (
                        <TableRow key={log.id}>
                          <TableCell>
                            <p className="text-sm">
                              {new Date(log.timestamp).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </p>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{rx?.rx_number}</p>
                              <p className="text-sm text-muted-foreground">{rx?.patient_name}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {log.action}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">{log.performed_by}</p>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">{log.notes || '-'}</p>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Prescription Details Dialog */}
      <Dialog open={showPrescriptionDetails} onOpenChange={setShowPrescriptionDetails}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Prescription Details - {selectedPrescription?.rx_number}</DialogTitle>
          </DialogHeader>
          {selectedPrescription && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Patient</Label>
                  <p className="font-medium">{selectedPrescription.patient_name}</p>
                  <p className="text-sm text-muted-foreground">DOB: {new Date(selectedPrescription.patient_dob).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label>Prescriber</Label>
                  <p className="font-medium">{selectedPrescription.prescriber_name}</p>
                  <p className="text-sm text-muted-foreground">Date: {new Date(selectedPrescription.date_prescribed).toLocaleDateString()}</p>
                </div>
              </div>

              <Separator />

              <div>
                <Label>Medication</Label>
                <p className="font-medium">{selectedPrescription.medication_name}</p>
                <p className="text-sm text-muted-foreground">{selectedPrescription.generic_name}</p>
                <p className="text-sm text-muted-foreground">{selectedPrescription.strength} {selectedPrescription.dosage_form}</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Quantity</Label>
                  <p className="font-medium">{selectedPrescription.quantity_prescribed}</p>
                </div>
                <div>
                  <Label>Days Supply</Label>
                  <p className="font-medium">{selectedPrescription.days_supply}</p>
                </div>
                <div>
                  <Label>Refills</Label>
                  <p className="font-medium">{selectedPrescription.refills_remaining}</p>
                </div>
              </div>

              <div>
                <Label>Directions for Use</Label>
                <p className="mt-1 p-3 bg-muted/50 rounded-lg">{selectedPrescription.sig}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Insurance Coverage</Label>
                  <p className="font-medium">{selectedPrescription.insurance_coverage ? 'Yes' : 'No'}</p>
                </div>
                <div>
                  <Label>Copay</Label>
                  <p className="font-medium">${selectedPrescription.copay_amount.toFixed(2)}</p>
                </div>
              </div>

              {selectedPrescription.notes && (
                <div>
                  <Label>Notes</Label>
                  <p className="mt-1 p-3 bg-muted/50 rounded-lg">{selectedPrescription.notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPrescriptionDetails(false)}>
              Close
            </Button>
            <Button onClick={() => toast.success('Prescription details exported')}>
              <FileText className="w-4 h-4 mr-2" />
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dispense Dialog */}
      <Dialog open={showDispenseDialog} onOpenChange={setShowDispenseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Dispense Medication - {selectedPrescription?.rx_number}</DialogTitle>
          </DialogHeader>
          {selectedPrescription && (
            <form onSubmit={handleDispensePrescription} className="space-y-4">
              <div>
                <Label>Medication</Label>
                <p className="font-medium">{selectedPrescription.medication_name}</p>
                <p className="text-sm text-muted-foreground">{selectedPrescription.strength}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity_dispensed">Quantity to Dispense</Label>
                <Input
                  id="quantity_dispensed"
                  type="number"
                  value={dispenseForm.quantity_dispensed}
                  onChange={(e) => setDispenseForm(prev => ({ ...prev, quantity_dispensed: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lot_number">Lot Number</Label>
                <Input
                  id="lot_number"
                  value={dispenseForm.lot_number}
                  onChange={(e) => setDispenseForm(prev => ({ ...prev, lot_number: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="expiration_date">Expiration Date</Label>
                <Input
                  id="expiration_date"
                  type="date"
                  value={dispenseForm.expiration_date}
                  onChange={(e) => setDispenseForm(prev => ({ ...prev, expiration_date: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Dispensing Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional notes about dispensing"
                  value={dispenseForm.notes}
                  onChange={(e) => setDispenseForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowDispenseDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Dispensing...' : 'Dispense Medication'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Counseling Dialog */}
      <Dialog open={showCounselingDialog} onOpenChange={setShowCounselingDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Patient Counseling - {selectedPrescription?.patient_name}</DialogTitle>
          </DialogHeader>
          {selectedPrescription && (
            <form onSubmit={handleCounseling} className="space-y-4">
              <div>
                <Label>Medication</Label>
                <p className="font-medium">{selectedPrescription.medication_name}</p>
                <p className="text-sm text-muted-foreground">{selectedPrescription.sig}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="counseling_notes">Counseling Points Covered</Label>
                <Textarea
                  id="counseling_notes"
                  placeholder="Document what was discussed with the patient..."
                  value={counselingForm.counseling_notes}
                  onChange={(e) => setCounselingForm(prev => ({ ...prev, counseling_notes: e.target.value }))}
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="patient_questions">Patient Questions</Label>
                <Textarea
                  id="patient_questions"
                  placeholder="Any questions the patient asked..."
                  value={counselingForm.patient_questions}
                  onChange={(e) => setCounselingForm(prev => ({ ...prev, patient_questions: e.target.value }))}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="additional_instructions">Additional Instructions</Label>
                <Textarea
                  id="additional_instructions"
                  placeholder="Any additional instructions given to patient..."
                  value={counselingForm.additional_instructions}
                  onChange={(e) => setCounselingForm(prev => ({ ...prev, additional_instructions: e.target.value }))}
                  rows={2}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowCounselingDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Recording...' : 'Complete Counseling'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}