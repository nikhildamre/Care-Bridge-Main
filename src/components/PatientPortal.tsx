import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar } from './ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { ScrollArea } from './ui/scroll-area';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  FileText, 
  Pill, 
  TestTube, 
  Heart, 
  CreditCard, 
  Download, 
  Bell, 
  ChevronRight,
  Activity,
  AlertCircle,
  CheckCircle,
  Phone,
  Mail,
  MapPin,
  Edit
} from 'lucide-react';
import { toast } from "sonner@2.0.3";

interface PatientPortalProps {
  patient: any;
  onUpdateProfile: (updates: any) => void;
  onBookAppointment: (appointmentData: any) => void;
  onRequestPrescriptionRefill: (prescriptionId: string, notes: string) => void;
}

export function PatientPortal({ patient, onUpdateProfile, onBookAppointment, onRequestPrescriptionRefill }: PatientPortalProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [appointmentDate, setAppointmentDate] = useState<Date | undefined>(new Date());
  const [showAppointmentDialog, setShowAppointmentDialog] = useState(false);
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState({
    appointment_type: '',
    reason: '',
    preferred_time: '',
    notes: ''
  });
  const [profileForm, setProfileForm] = useState({
    phone: patient?.phone || '',
    email: patient?.email || '',
    address: patient?.address || ''
  });
  const [notifications] = useState([
    { id: 1, type: 'appointment', message: 'Upcoming appointment tomorrow at 2:00 PM with Dr. Smith', time: '2 hours ago', read: false },
    { id: 2, type: 'result', message: 'Your lab results are now available', time: '1 day ago', read: false },
    { id: 3, type: 'prescription', message: 'Prescription refill ready for pickup', time: '2 days ago', read: true }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'status-completed';
      case 'abnormal': return 'status-urgent';
      case 'critical': return 'status-critical';
      case 'active': return 'status-completed';
      case 'completed': return 'status-completed';
      case 'pending': return 'status-routine';
      case 'scheduled': return 'status-routine';
      case 'confirmed': return 'bg-blue-50 text-blue-800 border-blue-200';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const handleAppointmentSubmit = () => {
    if (!appointmentDate || !appointmentForm.appointment_type || !appointmentForm.reason) {
      toast.error('Please fill in all required fields');
      return;
    }

    const appointmentData = {
      patient_id: patient.id,
      appointment_date: appointmentDate.toISOString().split('T')[0],
      appointment_type: appointmentForm.appointment_type,
      reason: appointmentForm.reason,
      notes: appointmentForm.notes,
      preferred_time: appointmentForm.preferred_time
    };

    onBookAppointment(appointmentData);
    setShowAppointmentDialog(false);
    setAppointmentForm({
      appointment_type: '',
      reason: '',
      preferred_time: '',
      notes: ''
    });
    toast.success('Appointment request submitted successfully');
  };

  const handleProfileUpdate = () => {
    onUpdateProfile(profileForm);
    setShowProfileDialog(false);
    toast.success('Profile updated successfully');
  };

  const handlePrescriptionRefill = (prescriptionId: string, medicationName: string) => {
    const notes = `Requesting refill for ${medicationName}`;
    onRequestPrescriptionRefill(prescriptionId, notes);
    toast.success('Refill request submitted');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cb-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-semibold text-primary">CareBridge Patient Portal</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
                {notifications.filter(n => !n.read).length > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {notifications.filter(n => !n.read).length}
                  </Badge>
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowProfileDialog(true)}>
                <User className="h-4 w-4 mr-2" />
                Profile
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Patient Info Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="medical-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold">{patient?.first_name} {patient?.last_name}</h2>
                    <p className="text-muted-foreground">MRN: {patient?.mrn}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        Born: {new Date(patient?.date_of_birth).toLocaleDateString()}
                      </div>
                      <Badge className={getStatusColor(patient?.status)}>
                        {patient?.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                <Button onClick={() => setShowAppointmentDialog(true)}>
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  Book Appointment
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
            <TabsTrigger value="medications">Medications</TabsTrigger>
            <TabsTrigger value="lab-results">Lab Results</TabsTrigger>
            <TabsTrigger value="vitals">Vitals</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Recent Appointments */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="medical-card">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <CalendarIcon className="h-5 w-5 mr-2" />
                      Recent Appointments
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {patient?.appointments?.slice(0, 3).map((appointment: any) => (
                        <div key={appointment.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div>
                            <p className="font-medium">{appointment.appointment_type}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(appointment.appointment_date).toLocaleDateString()} at {appointment.start_time}
                            </p>
                          </div>
                          <Badge className={getStatusColor(appointment.status)}>
                            {appointment.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Active Medications */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="medical-card">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Pill className="h-5 w-5 mr-2" />
                      Active Medications
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {patient?.medications?.filter((med: any) => med.status === 'active').slice(0, 3).map((medication: any) => (
                        <div key={medication.id} className="p-3 bg-muted/50 rounded-lg">
                          <p className="font-medium">{medication.medication_name}</p>
                          <p className="text-sm text-muted-foreground">{medication.dosage} - {medication.frequency}</p>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-2"
                            onClick={() => handlePrescriptionRefill(medication.id, medication.medication_name)}
                          >
                            Request Refill
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Recent Lab Results */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="medical-card">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TestTube className="h-5 w-5 mr-2" />
                      Recent Lab Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {patient?.lab_orders?.slice(0, 3).map((order: any) => (
                        <div key={order.id} className="p-3 bg-muted/50 rounded-lg">
                          <p className="font-medium">Order #{order.order_number}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Health Alerts */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="medical-card">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <AlertCircle className="h-5 w-5 mr-2" />
                      Health Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {patient?.allergies?.map((allergy: any) => (
                        <Alert key={allergy.id}>
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Allergy:</strong> {allergy.allergen}
                            {allergy.severity && (
                              <Badge variant="destructive" className="ml-2">{allergy.severity}</Badge>
                            )}
                          </AlertDescription>
                        </Alert>
                      ))}
                      {patient?.conditions?.filter((c: any) => c.status === 'active').map((condition: any) => (
                        <Alert key={condition.id}>
                          <Heart className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Condition:</strong> {condition.condition_name}
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Quick Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Card className="medical-card">
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Button variant="outline" className="w-full justify-start">
                        <Download className="h-4 w-4 mr-2" />
                        Download Medical Records
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <FileText className="h-4 w-4 mr-2" />
                        Request Medical Form
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <Phone className="h-4 w-4 mr-2" />
                        Contact Provider
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Contact Information */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card className="medical-card">
                  <CardHeader>
                    <CardTitle>Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <Phone className="h-4 w-4 mr-3 text-muted-foreground" />
                        <span>{patient?.phone || 'Not provided'}</span>
                      </div>
                      <div className="flex items-center">
                        <Mail className="h-4 w-4 mr-3 text-muted-foreground" />
                        <span>{patient?.email || 'Not provided'}</span>
                      </div>
                      <div className="flex items-start">
                        <MapPin className="h-4 w-4 mr-3 mt-0.5 text-muted-foreground" />
                        <span>{patient?.address || 'Not provided'}</span>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => setShowProfileDialog(true)}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Update Contact Info
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments">
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Appointment History</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {patient?.appointments?.map((appointment: any) => (
                      <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                            <CalendarIcon className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{appointment.appointment_type}</p>
                            <p className="text-sm text-muted-foreground">{appointment.reason}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(appointment.appointment_date).toLocaleDateString()} at {appointment.start_time}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(appointment.status)}>
                            {appointment.status}
                          </Badge>
                          {appointment.provider && (
                            <p className="text-sm text-muted-foreground mt-1">
                              Dr. {appointment.provider.first_name} {appointment.provider.last_name}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Other tabs content would be similar... */}
          <TabsContent value="medications">
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Medication History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {patient?.medications?.map((medication: any) => (
                    <div key={medication.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{medication.medication_name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {medication.strength} - {medication.dosage} - {medication.frequency}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Started: {new Date(medication.start_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(medication.status)}>
                            {medication.status}
                          </Badge>
                          {medication.status === 'active' && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="mt-2"
                              onClick={() => handlePrescriptionRefill(medication.id, medication.medication_name)}
                            >
                              Request Refill
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="lab-results">
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Lab Results</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {patient?.lab_orders?.map((order: any) => (
                    <div key={order.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-medium">Order #{order.order_number}</h4>
                          <p className="text-sm text-muted-foreground">
                            Ordered: {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                      {order.lab_tests && order.lab_tests.length > 0 && (
                        <div className="space-y-2">
                          {order.lab_tests.map((test: any) => (
                            <div key={test.id} className="pl-4 border-l-2 border-muted">
                              <p className="font-medium">{test.test_name}</p>
                              {test.result_value && (
                                <p className="text-sm">
                                  Result: {test.result_value} {test.result_unit}
                                  {test.abnormal_flag && (
                                    <Badge variant="outline" className="ml-2">
                                      {test.abnormal_flag}
                                    </Badge>
                                  )}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vitals">
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Vital Signs History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {patient?.vitals?.slice(0, 10).map((vital: any) => (
                    <div key={vital.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Activity className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{vital.vital_type.replace('_', ' ')}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(vital.recorded_at).toLocaleDateString()} at{' '}
                            {new Date(vital.recorded_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {vital.value_numeric || vital.value_text} {vital.unit}
                        </p>
                        <Badge className={getStatusColor(vital.status)}>
                          {vital.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing">
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Billing & Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {patient?.invoices?.map((invoice: any) => (
                    <div key={invoice.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Invoice #{invoice.invoice_number}</h4>
                          <p className="text-sm text-muted-foreground">
                            Service Date: {new Date(invoice.service_date).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Due Date: {new Date(invoice.due_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${invoice.total_amount}</p>
                          <p className="text-sm text-muted-foreground">
                            Balance: ${invoice.balance_amount}
                          </p>
                          <Badge className={getStatusColor(invoice.status)}>
                            {invoice.status}
                          </Badge>
                        </div>
                      </div>
                      {invoice.balance_amount > 0 && (
                        <Button variant="outline" size="sm" className="mt-2">
                          <CreditCard className="h-4 w-4 mr-2" />
                          Pay Now
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Book Appointment Dialog */}
      <Dialog open={showAppointmentDialog} onOpenChange={setShowAppointmentDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Book New Appointment</DialogTitle>
            <DialogDescription>
              Schedule an appointment with your healthcare provider.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Preferred Date</label>
              <Calendar
                mode="single"
                selected={appointmentDate}
                onSelect={setAppointmentDate}
                className="rounded-md border"
                disabled={(date) => date < new Date()}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Appointment Type</label>
              <Select 
                value={appointmentForm.appointment_type} 
                onValueChange={(value) => setAppointmentForm({...appointmentForm, appointment_type: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select appointment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="consultation">Consultation</SelectItem>
                  <SelectItem value="follow-up">Follow-up</SelectItem>
                  <SelectItem value="annual-checkup">Annual Checkup</SelectItem>
                  <SelectItem value="lab-results">Lab Results Review</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Preferred Time</label>
              <Select 
                value={appointmentForm.preferred_time} 
                onValueChange={(value) => setAppointmentForm({...appointmentForm, preferred_time: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select preferred time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Morning (8AM - 12PM)</SelectItem>
                  <SelectItem value="afternoon">Afternoon (12PM - 5PM)</SelectItem>
                  <SelectItem value="evening">Evening (5PM - 8PM)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Reason for Visit</label>
              <Textarea
                placeholder="Briefly describe the reason for your visit..."
                value={appointmentForm.reason}
                onChange={(e) => setAppointmentForm({...appointmentForm, reason: e.target.value})}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Additional Notes (Optional)</label>
              <Textarea
                placeholder="Any additional information..."
                value={appointmentForm.notes}
                onChange={(e) => setAppointmentForm({...appointmentForm, notes: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAppointmentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAppointmentSubmit}>
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Profile Update Dialog */}
      <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Contact Information</DialogTitle>
            <DialogDescription>
              Keep your contact information up to date.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Phone Number</label>
              <Input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                placeholder="(555) 123-4567"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Email Address</label>
              <Input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                placeholder="patient@example.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Address</label>
              <Textarea
                value={profileForm.address}
                onChange={(e) => setProfileForm({...profileForm, address: e.target.value})}
                placeholder="123 Main St, City, State 12345"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProfileDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleProfileUpdate}>
              Update Profile
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}