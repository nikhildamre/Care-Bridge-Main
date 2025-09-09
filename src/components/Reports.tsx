import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { 
  BarChart3,
  FileText,
  Download,
  Filter,
  Calendar as CalendarIcon,
  Users,
  Activity,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Eye,
  Share,
  ArrowLeft,
  PieChart,
  LineChart,
  Settings,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Printer,
  Mail,
  RefreshCw
} from "lucide-react";
import { DashboardProps } from '../types';
import { cardVariants, slideInFromLeft } from '../utils/animations';
import { formatDateTime, formatDate } from '../utils/helpers';
import { toast } from "sonner@2.0.3";

interface Report {
  id: string;
  name: string;
  description: string;
  category: string;
  type: 'table' | 'chart' | 'summary';
  status: 'ready' | 'generating' | 'error';
  lastGenerated: string;
  generatedBy: string;
  parameters?: Record<string, any>;
  data?: any[];
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  type: 'patient' | 'financial' | 'operational' | 'clinical' | 'administrative';
  filters: ReportFilter[];
  columns: ReportColumn[];
}

interface ReportFilter {
  id: string;
  name: string;
  type: 'date' | 'select' | 'text' | 'number';
  required: boolean;
  options?: { value: string; label: string; }[];
  defaultValue?: any;
}

interface ReportColumn {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'boolean';
  sortable: boolean;
  visible: boolean;
}

interface ReportMetrics {
  totalPatients: number;
  totalAppointments: number;
  totalRevenue: number;
  activeUsers: number;
  completionRate: number;
  growthRate: number;
}

export function Reports({ user, onNavigate, onBack }: DashboardProps) {
  const [selectedTab, setSelectedTab] = useState('dashboard');
  const [reports, setReports] = useState<Report[]>([]);
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [metrics, setMetrics] = useState<ReportMetrics>({
    totalPatients: 0,
    totalAppointments: 0,
    totalRevenue: 0,
    activeUsers: 0,
    completionRate: 0,
    growthRate: 0
  });

  // Filter states
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 30)),
    to: new Date()
  });
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    loadReportsData();
  }, []);

  const loadReportsData = () => {
    // Mock report templates
    const mockTemplates: ReportTemplate[] = [
      {
        id: 'patient-demographics',
        name: 'Patient Demographics Report',
        description: 'Comprehensive analysis of patient demographics and statistics',
        category: 'Patient Management',
        type: 'patient',
        filters: [
          { id: 'date_range', name: 'Date Range', type: 'date', required: true },
          { id: 'age_group', name: 'Age Group', type: 'select', required: false, 
            options: [
              { value: 'all', label: 'All Ages' },
              { value: '0-18', label: '0-18 years' },
              { value: '19-65', label: '19-65 years' },
              { value: '65+', label: '65+ years' }
            ]
          },
          { id: 'gender', name: 'Gender', type: 'select', required: false,
            options: [
              { value: 'all', label: 'All Genders' },
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
              { value: 'other', label: 'Other' }
            ]
          }
        ],
        columns: [
          { id: 'patient_id', name: 'Patient ID', type: 'text', sortable: true, visible: true },
          { id: 'name', name: 'Name', type: 'text', sortable: true, visible: true },
          { id: 'age', name: 'Age', type: 'number', sortable: true, visible: true },
          { id: 'gender', name: 'Gender', type: 'text', sortable: true, visible: true },
          { id: 'registration_date', name: 'Registration Date', type: 'date', sortable: true, visible: true }
        ]
      },
      {
        id: 'financial-summary',
        name: 'Financial Summary Report',
        description: 'Revenue, billing, and payment analysis',
        category: 'Financial',
        type: 'financial',
        filters: [
          { id: 'date_range', name: 'Date Range', type: 'date', required: true },
          { id: 'payment_method', name: 'Payment Method', type: 'select', required: false,
            options: [
              { value: 'all', label: 'All Methods' },
              { value: 'cash', label: 'Cash' },
              { value: 'credit_card', label: 'Credit Card' },
              { value: 'insurance', label: 'Insurance' }
            ]
          }
        ],
        columns: [
          { id: 'invoice_id', name: 'Invoice ID', type: 'text', sortable: true, visible: true },
          { id: 'patient_name', name: 'Patient', type: 'text', sortable: true, visible: true },
          { id: 'amount', name: 'Amount', type: 'number', sortable: true, visible: true },
          { id: 'payment_date', name: 'Payment Date', type: 'date', sortable: true, visible: true },
          { id: 'status', name: 'Status', type: 'text', sortable: true, visible: true }
        ]
      },
      {
        id: 'appointment-analysis',
        name: 'Appointment Analysis Report',
        description: 'Scheduling patterns, no-shows, and appointment statistics',
        category: 'Operations',
        type: 'operational',
        filters: [
          { id: 'date_range', name: 'Date Range', type: 'date', required: true },
          { id: 'department', name: 'Department', type: 'select', required: false,
            options: [
              { value: 'all', label: 'All Departments' },
              { value: 'cardiology', label: 'Cardiology' },
              { value: 'emergency', label: 'Emergency' },
              { value: 'pediatrics', label: 'Pediatrics' }
            ]
          },
          { id: 'status', name: 'Status', type: 'select', required: false,
            options: [
              { value: 'all', label: 'All Statuses' },
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'no_show', label: 'No Show' }
            ]
          }
        ],
        columns: [
          { id: 'appointment_id', name: 'Appointment ID', type: 'text', sortable: true, visible: true },
          { id: 'patient_name', name: 'Patient', type: 'text', sortable: true, visible: true },
          { id: 'doctor_name', name: 'Doctor', type: 'text', sortable: true, visible: true },
          { id: 'date_time', name: 'Date & Time', type: 'date', sortable: true, visible: true },
          { id: 'status', name: 'Status', type: 'text', sortable: true, visible: true }
        ]
      },
      {
        id: 'user-activity',
        name: 'User Activity Report',
        description: 'System usage and user activity analytics',
        category: 'Administrative',
        type: 'administrative',
        filters: [
          { id: 'date_range', name: 'Date Range', type: 'date', required: true },
          { id: 'user_role', name: 'User Role', type: 'select', required: false,
            options: [
              { value: 'all', label: 'All Roles' },
              { value: 'doctor', label: 'Doctor' },
              { value: 'nurse', label: 'Nurse' },
              { value: 'admin', label: 'Admin' },
              { value: 'receptionist', label: 'Receptionist' }
            ]
          }
        ],
        columns: [
          { id: 'user_id', name: 'User ID', type: 'text', sortable: true, visible: true },
          { id: 'name', name: 'Name', type: 'text', sortable: true, visible: true },
          { id: 'role', name: 'Role', type: 'text', sortable: true, visible: true },
          { id: 'login_count', name: 'Logins', type: 'number', sortable: true, visible: true },
          { id: 'last_active', name: 'Last Active', type: 'date', sortable: true, visible: true }
        ]
      },
      {
        id: 'clinical-outcomes',
        name: 'Clinical Outcomes Report',
        description: 'Treatment outcomes and clinical performance metrics',
        category: 'Clinical',
        type: 'clinical',
        filters: [
          { id: 'date_range', name: 'Date Range', type: 'date', required: true },
          { id: 'diagnosis', name: 'Diagnosis', type: 'text', required: false },
          { id: 'department', name: 'Department', type: 'select', required: false,
            options: [
              { value: 'all', label: 'All Departments' },
              { value: 'cardiology', label: 'Cardiology' },
              { value: 'emergency', label: 'Emergency' },
              { value: 'surgery', label: 'Surgery' }
            ]
          }
        ],
        columns: [
          { id: 'patient_id', name: 'Patient ID', type: 'text', sortable: true, visible: true },
          { id: 'diagnosis', name: 'Diagnosis', type: 'text', sortable: true, visible: true },
          { id: 'treatment', name: 'Treatment', type: 'text', sortable: true, visible: true },
          { id: 'outcome', name: 'Outcome', type: 'text', sortable: true, visible: true },
          { id: 'discharge_date', name: 'Discharge Date', type: 'date', sortable: true, visible: true }
        ]
      }
    ];

    // Mock generated reports
    const mockReports: Report[] = [
      {
        id: '1',
        name: 'Monthly Patient Demographics',
        description: 'Patient demographics for January 2024',
        category: 'Patient Management',
        type: 'table',
        status: 'ready',
        lastGenerated: '2024-01-26T10:30:00Z',
        generatedBy: 'Dr. Sarah Johnson',
        data: [
          { patient_id: 'P001', name: 'John Smith', age: 45, gender: 'Male', registration_date: '2024-01-15' },
          { patient_id: 'P002', name: 'Maria Garcia', age: 32, gender: 'Female', registration_date: '2024-01-18' },
          { patient_id: 'P003', name: 'Robert Johnson', age: 67, gender: 'Male', registration_date: '2024-01-20' }
        ]
      },
      {
        id: '2',
        name: 'Weekly Financial Summary',
        description: 'Revenue and billing summary for this week',
        category: 'Financial',
        type: 'summary',
        status: 'ready',
        lastGenerated: '2024-01-26T09:00:00Z',
        generatedBy: 'Finance Team',
        data: [
          { metric: 'Total Revenue', value: '$45,250.00', change: '+12.5%' },
          { metric: 'Outstanding Invoices', value: '$8,750.00', change: '-5.2%' },
          { metric: 'Payment Collections', value: '$38,500.00', change: '+15.8%' }
        ]
      },
      {
        id: '3',
        name: 'Appointment Analysis - Q1',
        description: 'Quarterly appointment statistics and trends',
        category: 'Operations',
        type: 'chart',
        status: 'generating',
        lastGenerated: '2024-01-25T16:45:00Z',
        generatedBy: 'Operations Manager'
      }
    ];

    // Mock metrics
    const mockMetrics: ReportMetrics = {
      totalPatients: 1247,
      totalAppointments: 3456,
      totalRevenue: 187650.00,
      activeUsers: 45,
      completionRate: 94.2,
      growthRate: 12.5
    };

    setTemplates(mockTemplates);
    setReports(mockReports);
    setMetrics(mockMetrics);
  };

  const generateReport = async (templateId: string, filters: Record<string, any> = {}) => {
    const template = templates.find(t => t.id === templateId);
    if (!template) {
      toast.error('Report template not found');
      return;
    }

    const newReport: Report = {
      id: Date.now().toString(),
      name: `${template.name} - ${formatDate(new Date())}`,
      description: `Generated ${template.description.toLowerCase()}`,
      category: template.category,
      type: template.type === 'patient' ? 'table' : 'summary',
      status: 'generating',
      lastGenerated: new Date().toISOString(),
      generatedBy: user?.name || 'System',
      parameters: filters
    };

    setReports(prev => [newReport, ...prev]);
    
    // Simulate report generation
    setTimeout(() => {
      setReports(prev => prev.map(r => 
        r.id === newReport.id 
          ? { ...r, status: 'ready', data: generateMockData(template) }
          : r
      ));
      toast.success('Report generated successfully');
    }, 3000);

    toast.info('Report generation started...');
  };

  const generateMockData = (template: ReportTemplate) => {
    // Generate mock data based on template type
    switch (template.id) {
      case 'patient-demographics':
        return [
          { patient_id: 'P001', name: 'John Smith', age: 45, gender: 'Male', registration_date: '2024-01-15' },
          { patient_id: 'P002', name: 'Maria Garcia', age: 32, gender: 'Female', registration_date: '2024-01-18' },
          { patient_id: 'P003', name: 'Robert Johnson', age: 67, gender: 'Male', registration_date: '2024-01-20' }
        ];
      case 'financial-summary':
        return [
          { invoice_id: 'INV-001', patient_name: 'John Smith', amount: 450.00, payment_date: '2024-01-26', status: 'Paid' },
          { invoice_id: 'INV-002', patient_name: 'Maria Garcia', amount: 300.00, payment_date: '2024-01-25', status: 'Paid' },
          { invoice_id: 'INV-003', patient_name: 'Robert Johnson', amount: 750.00, payment_date: '2024-01-24', status: 'Pending' }
        ];
      default:
        return [];
    }
  };

  const exportReport = (reportId: string, format: 'pdf' | 'csv' | 'excel') => {
    toast.success(`Exporting report as ${format.toUpperCase()}...`);
    // Mock export functionality
  };

  const filteredReports = reports.filter(report => {
    const matchesCategory = categoryFilter === 'all' || report.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    return matchesCategory && matchesStatus;
  });

  const filteredTemplates = templates.filter(template => {
    return categoryFilter === 'all' || template.category === categoryFilter;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ready': return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'generating': return <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'status-completed';
      case 'generating': return 'status-urgent';
      case 'error': return 'status-critical';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'table': return <FileText className="w-4 h-4" />;
      case 'chart': return <BarChart3 className="w-4 h-4" />;
      case 'summary': return <PieChart className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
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
            <h1 className="flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-cb-600" />
              Reports & Analytics
            </h1>
            <p className="text-muted-foreground">
              Generate comprehensive reports and view system analytics
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Popover open={showDatePicker} onOpenChange={setShowDatePicker}>
            <PopoverTrigger asChild>
              <Button variant="outline">
                <CalendarIcon className="w-4 h-4 mr-2" />
                Date Range
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                initialFocus
                mode="range"
                selected={{ from: dateRange.from, to: dateRange.to }}
                onSelect={(range) => {
                  if (range?.from) {
                    setDateRange({
                      from: range.from,
                      to: range.to || range.from
                    });
                  }
                }}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>
      </motion.div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { title: "Total Patients", value: metrics.totalPatients.toLocaleString(), icon: Users, color: "blue", trend: "+5.2%" },
          { title: "Appointments", value: metrics.totalAppointments.toLocaleString(), icon: CalendarIcon, color: "green", trend: "+8.1%" },
          { title: "Revenue", value: `$${metrics.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "purple", trend: `+${metrics.growthRate}%` },
          { title: "Active Users", value: metrics.activeUsers.toString(), icon: Activity, color: "orange", trend: "+2.3%" },
          { title: "Completion Rate", value: `${metrics.completionRate}%`, icon: CheckCircle2, color: "emerald", trend: "+1.5%" },
          { title: "Growth Rate", value: `${metrics.growthRate}%`, icon: TrendingUp, color: "cyan", trend: "+0.8%" }
        ].map((metric, index) => (
          <motion.div
            key={metric.title}
            custom={index}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
          >
            <Card className="medical-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-${metric.color}-100 rounded-lg flex items-center justify-center`}>
                    <metric.icon className={`w-5 h-5 text-${metric.color}-600`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-muted-foreground truncate">{metric.title}</p>
                    <p className="text-lg font-bold">{metric.value}</p>
                    <div className="flex items-center gap-1 text-xs text-green-600">
                      <TrendingUp className="w-3 h-3" />
                      {metric.trend}
                    </div>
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
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="reports">Generated Reports</TabsTrigger>
          <TabsTrigger value="templates">Report Templates</TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Reports */}
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <LineChart className="w-5 h-5 text-cb-600" />
                  Quick Reports
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => generateReport('patient-demographics')}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Patient Demographics (Current Month)
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => generateReport('financial-summary')}
                >
                  <DollarSign className="w-4 h-4 mr-2" />
                  Financial Summary (This Week)
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => generateReport('appointment-analysis')}
                >
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  Appointment Analysis (Today)
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => generateReport('user-activity')}
                >
                  <Activity className="w-4 h-4 mr-2" />
                  User Activity Report
                </Button>
              </CardContent>
            </Card>

            {/* Recent Reports */}
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-cb-600" />
                  Recent Reports
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {reports.slice(0, 5).map((report) => (
                  <div key={report.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(report.type)}
                      <div>
                        <div className="font-medium text-sm">{report.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatDateTime(report.lastGenerated)} by {report.generatedBy}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={getStatusColor(report.status)}>
                        {getStatusIcon(report.status)}
                      </Badge>
                      {report.status === 'ready' && (
                        <Button variant="ghost" size="sm" onClick={() => setSelectedReport(report)}>
                          <Eye className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Generated Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <div className="flex justify-between items-center">
                <CardTitle>Generated Reports</CardTitle>
                <div className="flex gap-2">
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="Patient Management">Patient Management</SelectItem>
                      <SelectItem value="Financial">Financial</SelectItem>
                      <SelectItem value="Operations">Operations</SelectItem>
                      <SelectItem value="Clinical">Clinical</SelectItem>
                      <SelectItem value="Administrative">Administrative</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="ready">Ready</SelectItem>
                      <SelectItem value="generating">Generating</SelectItem>
                      <SelectItem value="error">Error</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Generated</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.map((report) => (
                    <TableRow key={report.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{report.name}</div>
                          <div className="text-sm text-muted-foreground">{report.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{report.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getTypeIcon(report.type)}
                          <span className="capitalize">{report.type}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(report.status)}
                          <Badge variant="outline" className={getStatusColor(report.status)}>
                            {report.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        <div>{formatDateTime(report.lastGenerated)}</div>
                        <div>by {report.generatedBy}</div>
                      </TableCell>
                      <TableCell>
                        {report.status === 'ready' ? (
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" onClick={() => setSelectedReport(report)}>
                              <Eye className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => exportReport(report.id, 'pdf')}>
                              <Download className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Share className="w-3 h-3" />
                            </Button>
                          </div>
                        ) : (
                          <div className="text-sm text-muted-foreground">
                            {report.status === 'generating' ? 'Processing...' : 'Unavailable'}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle>Report Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTemplates.map((template) => (
                  <motion.div
                    key={template.id}
                    variants={slideInFromLeft}
                    initial="hidden"
                    animate="visible"
                  >
                    <Card className="medical-card h-full">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            {getTypeIcon(template.type)}
                            <Badge variant="outline" className="text-xs">{template.type}</Badge>
                          </div>
                          <Badge variant="secondary">{template.category}</Badge>
                        </div>
                        <h4 className="font-semibold mb-2">{template.name}</h4>
                        <p className="text-sm text-muted-foreground mb-4">{template.description}</p>
                        <div className="space-y-2 mb-4">
                          <h5 className="text-sm font-medium">Filters:</h5>
                          <div className="flex flex-wrap gap-1">
                            {template.filters.slice(0, 3).map((filter) => (
                              <Badge key={filter.id} variant="outline" className="text-xs">
                                {filter.name}
                              </Badge>
                            ))}
                            {template.filters.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{template.filters.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Button 
                          className="w-full" 
                          onClick={() => generateReport(template.id)}
                        >
                          Generate Report
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Report Viewer Modal */}
      <AnimatePresence>
        {selectedReport && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-lg font-semibold">{selectedReport.name}</h3>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => exportReport(selectedReport.id, 'pdf')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)}>
                    ✕
                  </Button>
                </div>
              </div>
              <div className="p-4 overflow-auto max-h-[60vh]">
                {selectedReport.data && selectedReport.data.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {Object.keys(selectedReport.data[0]).map((key) => (
                          <TableHead key={key} className="capitalize">
                            {key.replace(/_/g, ' ')}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedReport.data.map((row, index) => (
                        <TableRow key={index}>
                          {Object.values(row).map((value, cellIndex) => (
                            <TableCell key={cellIndex}>{String(value)}</TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No data available for this report
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}