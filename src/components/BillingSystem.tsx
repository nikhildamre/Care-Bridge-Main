import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { Separator } from "./ui/separator";
import { 
  CreditCard, 
  DollarSign, 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Plus,
  Send,
  Edit,
  Trash2,
  Mail,
  Phone,
  Calendar,
  User,
  Building,
  RefreshCw,
  ArrowLeft
} from "lucide-react";
import { cardVariants } from '../utils/animations';
import { toast } from "sonner@2.0.3";

interface BillingSystemProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

interface BillingInvoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  patient_name: string;
  patient_mrn?: string;
  service_date: string;
  due_date: string;
  total_amount: number;
  paid_amount: number;
  balance_amount: number;
  status: string;
  services: any[];
  notes: string;
  created_at: string;
}

interface BillingPayment {
  id: string;
  invoice_id: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  transaction_id: string;
  processor: string;
  status: string;
  reference_number: string;
  notes: string;
  created_at: string;
}

// Mock data for demo mode
const generateMockData = () => ({
  invoices: [
    {
      id: 'INV001',
      invoice_number: 'INV-2024-001',
      patient_id: 'PAT001',
      patient_name: 'Sarah Johnson',
      patient_mrn: 'MRN001',
      service_date: '2024-01-15',
      due_date: '2024-02-15',
      total_amount: 250.00,
      paid_amount: 0,
      balance_amount: 250.00,
      status: 'sent',
      services: [
        { code: '99213', description: 'Office Visit', quantity: 1, unit_price: 150.00, total_price: 150.00, category: 'Consultation' },
        { code: '85025', description: 'Blood Count', quantity: 1, unit_price: 100.00, total_price: 100.00, category: 'Lab' }
      ],
      notes: 'Annual checkup with lab work',
      created_at: '2024-01-15T10:00:00Z'
    },
    {
      id: 'INV002',
      invoice_number: 'INV-2024-002',
      patient_id: 'PAT002',
      patient_name: 'Michael Chen',
      patient_mrn: 'MRN002',
      service_date: '2024-01-10',
      due_date: '2024-01-25',
      total_amount: 180.00,
      paid_amount: 180.00,
      balance_amount: 0,
      status: 'paid',
      services: [
        { code: '99214', description: 'Extended Office Visit', quantity: 1, unit_price: 180.00, total_price: 180.00, category: 'Consultation' }
      ],
      notes: 'Follow-up visit for diabetes management',
      created_at: '2024-01-10T14:30:00Z'
    }
  ] as BillingInvoice[],
  payments: [
    {
      id: 'PAY001',
      invoice_id: 'INV002',
      amount: 180.00,
      payment_method: 'Credit Card',
      payment_date: '2024-01-12T09:15:00Z',
      transaction_id: 'TXN123456',
      processor: 'Stripe',
      status: 'completed',
      reference_number: 'CC-12345',
      notes: 'Payment processed successfully',
      created_at: '2024-01-12T09:15:00Z'
    }
  ] as BillingPayment[]
});

export function BillingSystem({ user, patients, onNavigate, onBack, systemStatus }: BillingSystemProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  const [payments, setPayments] = useState<BillingPayment[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(false);
  
  // Modal states
  const [showNewInvoice, setShowNewInvoice] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<BillingInvoice | null>(null);
  
  // Form states
  const [newInvoice, setNewInvoice] = useState({
    patient_id: '',
    service_date: '',
    due_date: '',
    services: [{ code: '', description: '', quantity: 1, unit_price: 0, category: '' }],
    notes: ''
  });
  
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    payment_method: 'Credit Card',
    reference_number: '',
    notes: ''
  });

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      // Always use mock data since APIs are not available
      const mockData = generateMockData();
      setInvoices(mockData.invoices);
      setPayments(mockData.payments);
    } catch (error) {
      console.error('Error loading initial data:', error);
      toast.error('Failed to load billing data');
      // Use mock data as fallback
      const mockData = generateMockData();
      setInvoices(mockData.invoices);
      setPayments(mockData.payments);
    } finally {
      setLoading(false);
    }
  };

  // Event handlers
  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const invoiceData = {
        ...newInvoice,
        services: newInvoice.services.map(service => ({
          ...service,
          total_price: service.quantity * service.unit_price
        }))
      };

      // Demo mode - add to local state
      const invoice: BillingInvoice = {
        id: `INV${Date.now()}`,
        invoice_number: `INV-2024-${String(invoices.length + 1).padStart(3, '0')}`,
        patient_id: invoiceData.patient_id,
        patient_name: patients.find(p => p.id === invoiceData.patient_id)?.firstName + ' ' + 
                     patients.find(p => p.id === invoiceData.patient_id)?.lastName || 'Unknown Patient',
        service_date: invoiceData.service_date,
        due_date: invoiceData.due_date,
        total_amount: invoiceData.services.reduce((sum, s) => sum + s.total_price, 0),
        paid_amount: 0,
        balance_amount: invoiceData.services.reduce((sum, s) => sum + s.total_price, 0),
        status: 'draft',
        services: invoiceData.services,
        notes: invoiceData.notes,
        created_at: new Date().toISOString()
      };
      
      setInvoices(prev => [...prev, invoice]);
      toast.success('Invoice created successfully');

      // Reset form and close modal
      setNewInvoice({
        patient_id: '',
        service_date: '',
        due_date: '',
        services: [{ code: '', description: '', quantity: 1, unit_price: 0, category: '' }],
        notes: ''
      });
      setShowNewInvoice(false);
    } catch (error) {
      console.error('Error creating invoice:', error);
      toast.error('Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    setLoading(true);
    try {
      // Demo mode - add to local state
      const payment: BillingPayment = {
        id: `PAY${Date.now()}`,
        invoice_id: selectedInvoice.id,
        amount: paymentForm.amount,
        payment_method: paymentForm.payment_method,
        reference_number: paymentForm.reference_number,
        notes: paymentForm.notes,
        payment_date: new Date().toISOString(),
        transaction_id: `TXN${Date.now()}`,
        processor: 'Demo Processor',
        status: 'completed',
        created_at: new Date().toISOString()
      };
      
      setPayments(prev => [...prev, payment]);
      
      // Update invoice
      setInvoices(prev =>
        prev.map(inv =>
          inv.id === selectedInvoice.id
            ? {
                ...inv,
                paid_amount: inv.paid_amount + paymentForm.amount,
                balance_amount: inv.total_amount - (inv.paid_amount + paymentForm.amount),
                status: (inv.total_amount - (inv.paid_amount + paymentForm.amount)) <= 0 ? 'paid' : 'partial'
              }
            : inv
        )
      );
      
      toast.success('Payment processed successfully');

      // Reset form and close modal
      setPaymentForm({
        amount: 0,
        payment_method: 'Credit Card',
        reference_number: '',
        notes: ''
      });
      setShowPaymentModal(false);
      setSelectedInvoice(null);
    } catch (error) {
      console.error('Error processing payment:', error);
      toast.error('Failed to process payment');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string | undefined | null) => {
    if (!status) return <Clock className="w-4 h-4 text-gray-400" />;
    
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'sent':
        return <Send className="w-4 h-4 text-blue-600" />;
      case 'partial':
        return <Clock className="w-4 h-4 text-orange-600" />;
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'draft':
        return <FileText className="w-4 h-4 text-gray-600" />;
      case 'cancelled':
        return <AlertTriangle className="w-4 h-4 text-gray-600" />;
      default:
        return <Clock className="w-4 h-4 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'status-completed';
      case 'sent':
        return 'status-routine';
      case 'partial':
        return 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800';
      case 'overdue':
        return 'status-critical';
      case 'draft':
        return 'bg-gray-50 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-300 dark:border-gray-800';
      case 'cancelled':
        return 'bg-gray-50 text-gray-800 border-gray-200 dark:bg-gray-900/20 dark:text-gray-300 dark:border-gray-800';
      default:
        return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const filteredInvoices = invoices.filter(invoice => {
    try {
      const matchesSearch = (invoice.patient_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                           (invoice.invoice_number || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                           (invoice.patient_mrn || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' || invoice.status === filterStatus;
      return matchesSearch && matchesStatus;
    } catch (error) {
      console.error('Error filtering invoice:', error, invoice);
      return false;
    }
  });

  const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.paid_amount || 0), 0);
  const totalOutstanding = invoices.reduce((sum, inv) => sum + (inv.balance_amount || 0), 0);
  const overdueInvoices = invoices.filter(inv => new Date(inv.due_date) < new Date() && (inv.balance_amount || 0) > 0);
  const paidInvoices = invoices.filter(inv => inv.status === 'paid');

  const statCards = [
    { title: "Total Revenue", value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: "green" },
    { title: "Outstanding", value: `$${totalOutstanding.toFixed(2)}`, icon: Clock, color: "orange" },
    { title: "Overdue", value: overdueInvoices.length, icon: AlertTriangle, color: "red" },
    { title: "Paid Invoices", value: paidInvoices.length, icon: CheckCircle, color: "blue" }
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
                  <CreditCard className="w-7 h-7 text-primary" />
                  <span>Billing System</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Manage invoices, payments, and billing records
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowNewInvoice(true)} disabled={loading}>
                <Plus className="w-4 h-4 mr-2" />
                New Invoice
              </Button>
              <Button variant="outline" onClick={() => toast.success('Exporting billing records...')}>
                <Download className="w-4 h-4 mr-2" />
                Export Records
              </Button>
              <Button variant="outline" onClick={loadInitialData} disabled={loading}>
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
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

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Invoices */}
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Recent Invoices
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {invoices.slice(0, 5).map((invoice) => (
                    <div key={invoice.id} className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{invoice.invoice_number}</p>
                          <p className="text-sm text-muted-foreground">{invoice.patient_name}</p>
                          <p className="text-sm text-muted-foreground">
                            Total: ${invoice.total_amount?.toFixed(2)} | Balance: ${invoice.balance_amount?.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className={getStatusColor(invoice.status)}>
                            {getStatusIcon(invoice.status)}
                            <span className="ml-1">{invoice.status || 'Unknown'}</span>
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            Due: {new Date(invoice.due_date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Payment Summary */}
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary" />
                    Payment Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-center">
                      <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
                      <p className="text-xl font-bold text-green-800">${totalRevenue.toFixed(2)}</p>
                      <p className="text-sm text-green-600">Total Collected</p>
                    </div>
                    <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg text-center">
                      <Clock className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                      <p className="text-xl font-bold text-orange-800">${totalOutstanding.toFixed(2)}</p>
                      <p className="text-sm text-orange-600">Outstanding</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h4 className="font-medium">Recent Payments</h4>
                    {payments.slice(0, 3).map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                        <div>
                          <p className="font-medium">${payment.amount.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">{payment.payment_method}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            {new Date(payment.payment_date).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-muted-foreground">{payment.reference_number}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="invoices" className="space-y-6">
            <div className="flex gap-4 items-center">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search invoices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Invoice Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Service Date</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Paid</TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInvoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(invoice.status)}
                            <Badge variant="outline" className={getStatusColor(invoice.status)}>
                              {invoice.status || 'Unknown'}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{invoice.invoice_number}</p>
                            <p className="text-sm text-muted-foreground">{invoice.patient_mrn}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{invoice.patient_name}</p>
                        </TableCell>
                        <TableCell>
                          {new Date(invoice.service_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">${invoice.total_amount?.toFixed(2)}</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-green-600">${invoice.paid_amount?.toFixed(2)}</span>
                        </TableCell>
                        <TableCell>
                          <span className={(invoice.balance_amount || 0) > 0 ? 'text-orange-600 font-medium' : 'text-green-600'}>
                            ${invoice.balance_amount?.toFixed(2)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={new Date(invoice.due_date) < new Date() && (invoice.balance_amount || 0) > 0 ? 'text-red-600 font-medium' : ''}>
                            {new Date(invoice.due_date).toLocaleDateString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => toast.info(`Viewing ${invoice.invoice_number}`)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            {(invoice.balance_amount || 0) > 0 && (
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedInvoice(invoice);
                                  setPaymentForm({
                                    amount: invoice.balance_amount || 0,
                                    payment_method: 'Credit Card',
                                    reference_number: '',
                                    notes: ''
                                  });
                                  setShowPaymentModal(true);
                                }}
                              >
                                <CreditCard className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  Payment History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>
                          {new Date(payment.payment_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">
                            {invoices.find(inv => inv.id === payment.invoice_id)?.invoice_number || 'N/A'}
                          </p>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">${payment.amount.toFixed(2)}</span>
                        </TableCell>
                        <TableCell>
                          {payment.payment_method}
                        </TableCell>
                        <TableCell>
                          {payment.reference_number}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusColor(payment.status)}>
                            {payment.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* New Invoice Dialog */}
      <Dialog open={showNewInvoice} onOpenChange={setShowNewInvoice}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Invoice</DialogTitle>
            <DialogDescription>
              Create a new invoice for patient services and procedures.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateInvoice} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patient">Patient</Label>
                <Select
                  value={newInvoice.patient_id}
                  onValueChange={(value) => setNewInvoice(prev => ({ ...prev, patient_id: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="service_date">Service Date</Label>
                <Input
                  type="date"
                  value={newInvoice.service_date}
                  onChange={(e) => setNewInvoice(prev => ({ ...prev, service_date: e.target.value }))}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input
                type="date"
                value={newInvoice.due_date}
                onChange={(e) => setNewInvoice(prev => ({ ...prev, due_date: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-4">
              <Label>Services</Label>
              {newInvoice.services.map((service, index) => (
                <div key={index} className="grid grid-cols-4 gap-2 p-3 border rounded-lg">
                  <Input
                    placeholder="Service code"
                    value={service.code}
                    onChange={(e) => {
                      const newServices = [...newInvoice.services];
                      newServices[index].code = e.target.value;
                      setNewInvoice(prev => ({ ...prev, services: newServices }));
                    }}
                    required
                  />
                  <Input
                    placeholder="Description"
                    value={service.description}
                    onChange={(e) => {
                      const newServices = [...newInvoice.services];
                      newServices[index].description = e.target.value;
                      setNewInvoice(prev => ({ ...prev, services: newServices }));
                    }}
                    required
                  />
                  <Input
                    type="number"
                    placeholder="Quantity"
                    value={service.quantity}
                    onChange={(e) => {
                      const newServices = [...newInvoice.services];
                      newServices[index].quantity = parseInt(e.target.value) || 1;
                      setNewInvoice(prev => ({ ...prev, services: newServices }));
                    }}
                    required
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Unit price"
                    value={service.unit_price}
                    onChange={(e) => {
                      const newServices = [...newInvoice.services];
                      newServices[index].unit_price = parseFloat(e.target.value) || 0;
                      setNewInvoice(prev => ({ ...prev, services: newServices }));
                    }}
                    required
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                placeholder="Additional notes or comments"
                value={newInvoice.notes}
                onChange={(e) => setNewInvoice(prev => ({ ...prev, notes: e.target.value }))}
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowNewInvoice(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Invoice'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
            <DialogDescription>
              Record a payment for invoice {selectedInvoice?.invoice_number}.
            </DialogDescription>
          </DialogHeader>
          {selectedInvoice && (
            <form onSubmit={handleProcessPayment} className="space-y-4">
              <div>
                <Label>Invoice Details</Label>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="font-medium">{selectedInvoice.invoice_number}</p>
                  <p className="text-sm text-muted-foreground">{selectedInvoice.patient_name}</p>
                  <p className="text-sm">Balance: ${selectedInvoice.balance_amount.toFixed(2)}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Payment Amount</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_method">Payment Method</Label>
                <Select
                  value={paymentForm.payment_method}
                  onValueChange={(value) => setPaymentForm(prev => ({ ...prev, payment_method: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Credit Card">Credit Card</SelectItem>
                    <SelectItem value="Debit Card">Debit Card</SelectItem>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Check">Check</SelectItem>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference">Reference Number</Label>
                <Input
                  placeholder="Transaction or check number"
                  value={paymentForm.reference_number}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, reference_number: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  placeholder="Additional payment notes"
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowPaymentModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Processing...' : 'Process Payment'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}