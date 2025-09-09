import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { Alert, AlertDescription } from "./ui/alert";
import { Separator } from "./ui/separator";
import { toast } from "sonner@2.0.3";
import { 
  User,
  Clock,
  CheckCircle,
  AlertTriangle,
  Calendar,
  Phone,
  MapPin,
  FileText,
  Heart,
  Pill,
  Shield,
  CreditCard,
  QrCode,
  Search,
  UserCheck,
  ArrowLeft,
  RefreshCw,
  PrinterIcon,
  Camera
} from "lucide-react";
import { cardVariants } from '../utils/animations';

interface PatientCheckInProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

interface CheckInData {
  appointment_id: string;
  patient_id: string;
  patient_name: string;
  appointment_time: string;
  provider_name: string;
  appointment_type: string;
  reason: string;
  insurance_verified: boolean;
  copay_amount: number;
  emergency_contact_verified: boolean;
  medications_reviewed: boolean;
  allergies_reviewed: boolean;
  vitals_required: boolean;
  forms_completed: boolean;
  check_in_time: string;
  status: 'pending' | 'in-progress' | 'completed';
  notes: string;
}

const mockCheckIns: CheckInData[] = [
  {
    appointment_id: 'APT001',
    patient_id: 'PAT001',
    patient_name: 'Sarah Johnson',
    appointment_time: '09:00 AM',
    provider_name: 'Dr. Emily Smith',
    appointment_type: 'Consultation',
    reason: 'Annual checkup',
    insurance_verified: true,
    copay_amount: 25,
    emergency_contact_verified: true,
    medications_reviewed: false,
    allergies_reviewed: false,
    vitals_required: true,
    forms_completed: false,
    check_in_time: '08:45 AM',
    status: 'in-progress',
    notes: ''
  },
  {
    appointment_id: 'APT002',
    patient_id: 'PAT002',
    patient_name: 'Michael Chen',
    appointment_time: '10:00 AM',
    provider_name: 'Dr. James Wilson',
    appointment_type: 'Follow-up',
    reason: 'Diabetes management',
    insurance_verified: false,
    copay_amount: 0,
    emergency_contact_verified: false,
    medications_reviewed: false,
    allergies_reviewed: false,
    vitals_required: true,
    forms_completed: false,
    check_in_time: '',
    status: 'pending',
    notes: ''
  }
];

export function PatientCheckIn({ user, patients, onNavigate, onBack, systemStatus }: PatientCheckInProps) {
  const [selectedTab, setSelectedTab] = useState('queue');
  const [checkIns, setCheckIns] = useState<CheckInData[]>(mockCheckIns);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCheckIn, setSelectedCheckIn] = useState<CheckInData | null>(null);
  const [showCheckInDialog, setShowCheckInDialog] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleStartCheckIn = (checkIn: CheckInData) => {
    setSelectedCheckIn(checkIn);
    setShowCheckInDialog(true);
  };

  const handleCompleteCheckIn = () => {
    if (!selectedCheckIn) return;

    setCheckIns(prev =>
      prev.map(ci =>
        ci.appointment_id === selectedCheckIn.appointment_id
          ? {
              ...ci,
              status: 'completed' as const,
              check_in_time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              insurance_verified: true,
              emergency_contact_verified: true,
              medications_reviewed: true,
              allergies_reviewed: true,
              forms_completed: true
            }
          : ci
      )
    );

    setShowCheckInDialog(false);
    setSelectedCheckIn(null);
    toast.success('Patient check-in completed successfully');
  };

  const handleUpdateCheckInField = (field: keyof CheckInData, value: any) => {
    if (!selectedCheckIn) return;

    const updatedCheckIn = { ...selectedCheckIn, [field]: value };
    setSelectedCheckIn(updatedCheckIn);

    setCheckIns(prev =>
      prev.map(ci =>
        ci.appointment_id === selectedCheckIn.appointment_id ? updatedCheckIn : ci
      )
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-50 text-orange-800 border-orange-200';
      case 'in-progress': return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'completed': return 'status-completed';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getCheckInProgress = (checkIn: CheckInData) => {
    const items = [
      checkIn.insurance_verified,
      checkIn.emergency_contact_verified,
      checkIn.medications_reviewed,
      checkIn.allergies_reviewed,
      checkIn.forms_completed
    ];
    const completed = items.filter(Boolean).length;
    const total = items.length;
    return { completed, total, percentage: (completed / total) * 100 };
  };

  const filteredCheckIns = checkIns.filter(checkIn =>
    checkIn.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    checkIn.provider_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingCheckIns = checkIns.filter(ci => ci.status === 'pending').length;
  const inProgressCheckIns = checkIns.filter(ci => ci.status === 'in-progress').length;
  const completedToday = checkIns.filter(ci => ci.status === 'completed').length;
  const avgCheckInTime = '5.2'; // Mock average

  const statCards = [
    { title: "Pending Check-ins", value: pendingCheckIns, icon: Clock, color: "orange" },
    { title: "In Progress", value: inProgressCheckIns, icon: User, color: "blue" },
    { title: "Completed Today", value: completedToday, icon: CheckCircle, color: "green" },
    { title: "Avg Check-in Time", value: `${avgCheckInTime} min`, icon: AlertTriangle, color: "purple" }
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
                  <UserCheck className="w-7 h-7 text-primary" />
                  <span>Patient Check-In</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Manage patient arrivals and check-in process
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowQRScanner(true)}>
                <QrCode className="w-4 h-4 mr-2" />
                QR Check-In
              </Button>
              <Button variant="outline" onClick={() => toast.success('Refreshing check-in queue...')}>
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

        {/* Main Content */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="queue">Check-In Queue</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="kiosk">Self-Service Kiosk</TabsTrigger>
          </TabsList>

          <div className="flex gap-4 items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search patients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <TabsContent value="queue" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredCheckIns.filter(ci => ci.status !== 'completed').map((checkIn) => {
                const progress = getCheckInProgress(checkIn);
                return (
                  <motion.div
                    key={checkIn.appointment_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02, y: -2 }}
                  >
                    <Card className="medical-card">
                      <CardHeader className="medical-header">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="flex items-center gap-2">
                              <User className="w-5 h-5 text-primary" />
                              {checkIn.patient_name}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">
                              {checkIn.appointment_time} with {checkIn.provider_name}
                            </p>
                          </div>
                          <Badge variant="outline" className={getStatusColor(checkIn.status)}>
                            {checkIn.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>{checkIn.appointment_type}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-muted-foreground" />
                            <span>{checkIn.reason}</span>
                          </div>
                        </div>

                        <Separator />

                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span>Check-in Progress</span>
                            <span>{progress.completed}/{progress.total}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${progress.percentage}%` }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className={`flex items-center gap-1 ${checkIn.insurance_verified ? 'text-green-600' : 'text-orange-600'}`}>
                            <Shield className="w-3 h-3" />
                            <span>Insurance {checkIn.insurance_verified ? '✓' : '○'}</span>
                          </div>
                          <div className={`flex items-center gap-1 ${checkIn.emergency_contact_verified ? 'text-green-600' : 'text-orange-600'}`}>
                            <Phone className="w-3 h-3" />
                            <span>Emergency Contact {checkIn.emergency_contact_verified ? '✓' : '○'}</span>
                          </div>
                          <div className={`flex items-center gap-1 ${checkIn.medications_reviewed ? 'text-green-600' : 'text-orange-600'}`}>
                            <Pill className="w-3 h-3" />
                            <span>Medications {checkIn.medications_reviewed ? '✓' : '○'}</span>
                          </div>
                          <div className={`flex items-center gap-1 ${checkIn.forms_completed ? 'text-green-600' : 'text-orange-600'}`}>
                            <FileText className="w-3 h-3" />
                            <span>Forms {checkIn.forms_completed ? '✓' : '○'}</span>
                          </div>
                        </div>

                        <div className="flex gap-2 mt-4">
                          <Button
                            size="sm"
                            onClick={() => handleStartCheckIn(checkIn)}
                            className="flex-1"
                          >
                            {checkIn.status === 'pending' ? 'Start Check-In' : 'Continue Check-In'}
                          </Button>
                          <Button variant="outline" size="sm">
                            <PrinterIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="completed" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>Completed Check-Ins Today</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredCheckIns.filter(ci => ci.status === 'completed').map((checkIn) => (
                    <div key={checkIn.appointment_id} className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">{checkIn.patient_name}</p>
                          <p className="text-sm text-muted-foreground">
                            Checked in at {checkIn.check_in_time} for {checkIn.appointment_time}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">Completed</p>
                        <p className="text-sm text-muted-foreground">{checkIn.provider_name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="kiosk" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>Self-Service Kiosk Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Kiosk functionality allows patients to check themselves in using QR codes or patient IDs.
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">QR Code Check-In</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center space-y-4">
                        <div className="w-32 h-32 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mx-auto">
                          <QrCode className="w-16 h-16 text-gray-400" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Patients can scan QR codes from appointment confirmations
                        </p>
                        <Button onClick={() => setShowQRScanner(true)}>
                          <Camera className="w-4 h-4 mr-2" />
                          Scan QR Code
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Manual Check-In</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="patientId">Patient ID or Name</Label>
                          <Input
                            id="patientId"
                            placeholder="Enter patient information"
                          />
                        </div>
                        <div>
                          <Label htmlFor="dob">Date of Birth</Label>
                          <Input
                            id="dob"
                            type="date"
                          />
                        </div>
                        <Button className="w-full">
                          <User className="w-4 h-4 mr-2" />
                          Start Check-In
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Check-In Detail Dialog */}
      <Dialog open={showCheckInDialog} onOpenChange={setShowCheckInDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Check-In Details - {selectedCheckIn?.patient_name}</DialogTitle>
          </DialogHeader>
          {selectedCheckIn && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Appointment Time</Label>
                  <p className="font-medium">{selectedCheckIn.appointment_time}</p>
                </div>
                <div>
                  <Label>Provider</Label>
                  <p className="font-medium">{selectedCheckIn.provider_name}</p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium">Check-In Requirements</h4>
                
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield className="w-5 h-5 text-primary" />
                      <span>Insurance Verification</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedCheckIn.insurance_verified ? "default" : "secondary"}>
                        {selectedCheckIn.insurance_verified ? "Verified" : "Pending"}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateCheckInField('insurance_verified', !selectedCheckIn.insurance_verified)}
                      >
                        {selectedCheckIn.insurance_verified ? "Unverify" : "Verify"}
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-primary" />
                      <span>Emergency Contact</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedCheckIn.emergency_contact_verified ? "default" : "secondary"}>
                        {selectedCheckIn.emergency_contact_verified ? "Verified" : "Pending"}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateCheckInField('emergency_contact_verified', !selectedCheckIn.emergency_contact_verified)}
                      >
                        {selectedCheckIn.emergency_contact_verified ? "Unverify" : "Verify"}
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Pill className="w-5 h-5 text-primary" />
                      <span>Medications Review</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedCheckIn.medications_reviewed ? "default" : "secondary"}>
                        {selectedCheckIn.medications_reviewed ? "Reviewed" : "Pending"}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateCheckInField('medications_reviewed', !selectedCheckIn.medications_reviewed)}
                      >
                        {selectedCheckIn.medications_reviewed ? "Unreview" : "Review"}
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Heart className="w-5 h-5 text-primary" />
                      <span>Allergies Review</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedCheckIn.allergies_reviewed ? "default" : "secondary"}>
                        {selectedCheckIn.allergies_reviewed ? "Reviewed" : "Pending"}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateCheckInField('allergies_reviewed', !selectedCheckIn.allergies_reviewed)}
                      >
                        {selectedCheckIn.allergies_reviewed ? "Unreview" : "Review"}
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-primary" />
                      <span>Forms Completion</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={selectedCheckIn.forms_completed ? "default" : "secondary"}>
                        {selectedCheckIn.forms_completed ? "Completed" : "Pending"}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateCheckInField('forms_completed', !selectedCheckIn.forms_completed)}
                      >
                        {selectedCheckIn.forms_completed ? "Uncomplete" : "Complete"}
                      </Button>
                    </div>
                  </div>
                </div>

                {selectedCheckIn.copay_amount > 0 && (
                  <Alert>
                    <CreditCard className="h-4 w-4" />
                    <AlertDescription>
                      Copay Required: ${selectedCheckIn.copay_amount}
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Check-In Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Add any additional notes for the provider..."
                  value={selectedCheckIn.notes}
                  onChange={(e) => handleUpdateCheckInField('notes', e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCheckInDialog(false)}>
              Close
            </Button>
            <Button onClick={handleCompleteCheckIn}>
              Complete Check-In
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* QR Scanner Dialog */}
      <Dialog open={showQRScanner} onOpenChange={setShowQRScanner}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code Check-In</DialogTitle>
          </DialogHeader>
          <div className="text-center space-y-4">
            <div className="w-64 h-64 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mx-auto">
              <div className="text-center">
                <Camera className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Camera view would appear here</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Position the QR code within the camera frame
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowQRScanner(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              setShowQRScanner(false);
              toast.success('QR code scanned successfully - starting check-in');
            }}>
              Manual Entry
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}