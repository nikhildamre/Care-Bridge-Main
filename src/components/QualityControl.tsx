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
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Activity,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Settings,
  Calendar,
  User,
  FileText,
  Search,
  RefreshCw,
  ArrowLeft,
  Beaker,
  Thermometer,
  Gauge,
  Target,
  AlertCircle
} from "lucide-react";
import { cardVariants } from '../utils/animations';

interface QualityControlProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

interface QualityControlTest {
  id: string;
  control_name: string;
  test_type: string;
  lot_number: string;
  expiration_date: string;
  target_value: number;
  acceptable_range: { min: number; max: number };
  warning_range: { min: number; max: number };
  unit: string;
  instrument: string;
  last_run: string;
  status: 'pass' | 'fail' | 'warning' | 'pending';
  trend: 'stable' | 'increasing' | 'decreasing';
  results: QCResult[];
}

interface QCResult {
  id: string;
  run_date: string;
  operator: string;
  result_value: number;
  status: 'pass' | 'fail' | 'warning';
  comment?: string;
}

interface Instrument {
  id: string;
  name: string;
  model: string;
  serial_number: string;
  location: string;
  status: 'operational' | 'maintenance' | 'out-of-order';
  last_calibration: string;
  next_calibration: string;
  last_qc: string;
  qc_frequency: string;
}

const mockQCTests: QualityControlTest[] = [
  {
    id: 'QC001',
    control_name: 'Glucose Control Level 1',
    test_type: 'Chemistry',
    lot_number: 'LOT123456',
    expiration_date: '2024-12-31',
    target_value: 100,
    acceptable_range: { min: 95, max: 105 },
    warning_range: { min: 90, max: 110 },
    unit: 'mg/dL',
    instrument: 'Analyzer A',
    last_run: '2024-01-15T08:00:00Z',
    status: 'pass',
    trend: 'stable',
    results: [
      { id: 'R001', run_date: '2024-01-15T08:00:00Z', operator: 'Tech001', result_value: 102, status: 'pass' },
      { id: 'R002', run_date: '2024-01-14T08:00:00Z', operator: 'Tech002', result_value: 98, status: 'pass' },
      { id: 'R003', run_date: '2024-01-13T08:00:00Z', operator: 'Tech001', result_value: 103, status: 'pass' }
    ]
  },
  {
    id: 'QC002',
    control_name: 'CBC Control Normal',
    test_type: 'Hematology',
    lot_number: 'LOT789012',
    expiration_date: '2024-11-30',
    target_value: 12.5,
    acceptable_range: { min: 11.8, max: 13.2 },
    warning_range: { min: 11.0, max: 14.0 },
    unit: 'g/dL',
    instrument: 'Hematology Analyzer',
    last_run: '2024-01-15T07:30:00Z',
    status: 'warning',
    trend: 'increasing',
    results: [
      { id: 'R004', run_date: '2024-01-15T07:30:00Z', operator: 'Tech002', result_value: 13.8, status: 'warning' },
      { id: 'R005', run_date: '2024-01-14T07:30:00Z', operator: 'Tech001', result_value: 13.1, status: 'pass' },
      { id: 'R006', run_date: '2024-01-13T07:30:00Z', operator: 'Tech002', result_value: 12.9, status: 'pass' }
    ]
  },
  {
    id: 'QC003',
    control_name: 'Troponin Control High',
    test_type: 'Immunoassay',
    lot_number: 'LOT345678',
    expiration_date: '2024-10-15',
    target_value: 25.0,
    acceptable_range: { min: 22.5, max: 27.5 },
    warning_range: { min: 20.0, max: 30.0 },
    unit: 'ng/mL',
    instrument: 'Immunoassay Analyzer',
    last_run: '2024-01-15T09:00:00Z',
    status: 'fail',
    trend: 'decreasing',
    results: [
      { id: 'R007', run_date: '2024-01-15T09:00:00Z', operator: 'Tech003', result_value: 18.5, status: 'fail', comment: 'Out of range - instrument issue suspected' },
      { id: 'R008', run_date: '2024-01-14T09:00:00Z', operator: 'Tech001', result_value: 24.8, status: 'pass' },
      { id: 'R009', run_date: '2024-01-13T09:00:00Z', operator: 'Tech003', result_value: 25.2, status: 'pass' }
    ]
  }
];

const mockInstruments: Instrument[] = [
  {
    id: 'INST001',
    name: 'Analyzer A',
    model: 'ChemMax 3000',
    serial_number: 'CM3000-001',
    location: 'Chemistry Lab',
    status: 'operational',
    last_calibration: '2024-01-01',
    next_calibration: '2024-04-01',
    last_qc: '2024-01-15',
    qc_frequency: 'Daily'
  },
  {
    id: 'INST002',
    name: 'Hematology Analyzer',
    model: 'HemoCount Pro',
    serial_number: 'HCP-002',
    location: 'Hematology Lab',
    status: 'maintenance',
    last_calibration: '2023-12-15',
    next_calibration: '2024-03-15',
    last_qc: '2024-01-14',
    qc_frequency: 'Daily'
  },
  {
    id: 'INST003',
    name: 'Immunoassay Analyzer',
    model: 'ImmunoMax 500',
    serial_number: 'IM500-003',
    location: 'Immunology Lab',
    status: 'out-of-order',
    last_calibration: '2024-01-10',
    next_calibration: '2024-04-10',
    last_qc: '2024-01-15',
    qc_frequency: 'Daily'
  }
];

export function QualityControl({ user, patients, onNavigate, onBack, systemStatus }: QualityControlProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [qcTests, setQCTests] = useState<QualityControlTest[]>(mockQCTests);
  const [instruments, setInstruments] = useState<Instrument[]>(mockInstruments);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedTest, setSelectedTest] = useState<QualityControlTest | null>(null);
  const [showTestDetails, setShowTestDetails] = useState(false);
  const [showRunQC, setShowRunQC] = useState(false);
  const [loading, setLoading] = useState(false);

  const [qcForm, setQCForm] = useState({
    result_value: '',
    comment: ''
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass': return 'status-completed';
      case 'warning': return 'status-urgent';
      case 'fail': return 'status-critical';
      case 'pending': return 'bg-gray-50 text-gray-800 border-gray-200';
      case 'operational': return 'status-completed';
      case 'maintenance': return 'status-urgent';
      case 'out-of-order': return 'status-critical';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
      case 'operational': return <CheckCircle className="w-4 h-4" />;
      case 'warning':
      case 'maintenance': return <AlertTriangle className="w-4 h-4" />;
      case 'fail':
      case 'out-of-order': return <XCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="w-4 h-4 text-orange-600" />;
      case 'decreasing': return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'stable': return <BarChart3 className="w-4 h-4 text-green-600" />;
      default: return <BarChart3 className="w-4 h-4 text-gray-600" />;
    }
  };

  const handleRunQC = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTest) return;

    setLoading(true);
    
    const resultValue = parseFloat(qcForm.result_value);
    let status: 'pass' | 'warning' | 'fail';

    if (resultValue >= selectedTest.acceptable_range.min && resultValue <= selectedTest.acceptable_range.max) {
      status = 'pass';
    } else if (resultValue >= selectedTest.warning_range.min && resultValue <= selectedTest.warning_range.max) {
      status = 'warning';
    } else {
      status = 'fail';
    }

    const newResult: QCResult = {
      id: `R${Date.now()}`,
      run_date: new Date().toISOString(),
      operator: user.id,
      result_value: resultValue,
      status,
      comment: qcForm.comment || undefined
    };

    setQCTests(prev =>
      prev.map(test =>
        test.id === selectedTest.id
          ? {
              ...test,
              status,
              last_run: new Date().toISOString(),
              results: [newResult, ...test.results.slice(0, 9)] // Keep last 10 results
            }
          : test
      )
    );

    setQCForm({ result_value: '', comment: '' });
    setShowRunQC(false);
    setSelectedTest(null);
    setLoading(false);

    if (status === 'fail') {
      toast.error('QC Failed - Instrument requires attention');
    } else if (status === 'warning') {
      toast.warning('QC Warning - Monitor closely');
    } else {
      toast.success('QC Passed successfully');
    }
  };

  const filteredTests = qcTests.filter(test => {
    const matchesSearch = test.control_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         test.instrument.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || test.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const passedTests = qcTests.filter(test => test.status === 'pass').length;
  const warningTests = qcTests.filter(test => test.status === 'warning').length;
  const failedTests = qcTests.filter(test => test.status === 'fail').length;
  const operationalInstruments = instruments.filter(inst => inst.status === 'operational').length;

  const statCards = [
    { title: "QC Tests Passed", value: passedTests, icon: CheckCircle, color: "green" },
    { title: "Warning Tests", value: warningTests, icon: AlertTriangle, color: "orange" },
    { title: "Failed Tests", value: failedTests, icon: XCircle, color: "red" },
    { title: "Operational Instruments", value: operationalInstruments, icon: Activity, color: "blue" }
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
                  <Shield className="w-7 h-7 text-primary" />
                  <span>Quality Control</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Monitor and manage laboratory quality control processes
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => toast.success('Refreshing QC data...')}>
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

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">QC Overview</TabsTrigger>
            <TabsTrigger value="instruments">Instruments</TabsTrigger>
            <TabsTrigger value="trends">Trends & Reports</TabsTrigger>
          </TabsList>

          <div className="flex gap-4 items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search QC tests..."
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
                <SelectItem value="pass">Pass</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="fail">Fail</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <TabsContent value="overview" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  Quality Control Tests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Control Name</TableHead>
                      <TableHead>Instrument</TableHead>
                      <TableHead>Target/Range</TableHead>
                      <TableHead>Last Result</TableHead>
                      <TableHead>Trend</TableHead>
                      <TableHead>Last Run</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTests.map((test) => {
                      const lastResult = test.results[0];
                      return (
                        <TableRow key={test.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(test.status)}
                              <Badge variant="outline" className={getStatusColor(test.status)}>
                                {test.status}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{test.control_name}</p>
                              <p className="text-sm text-muted-foreground">{test.test_type}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium">{test.instrument}</p>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{test.target_value} {test.unit}</p>
                              <p className="text-sm text-muted-foreground">
                                {test.acceptable_range.min}-{test.acceptable_range.max}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            {lastResult && (
                              <div>
                                <p className="font-medium">{lastResult.result_value} {test.unit}</p>
                                <Badge variant="outline" className={getStatusColor(lastResult.status)}>
                                  {lastResult.status}
                                </Badge>
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getTrendIcon(test.trend)}
                              <span className="text-sm capitalize">{test.trend}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">
                              {new Date(test.last_run).toLocaleDateString()}
                            </p>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedTest(test);
                                  setShowTestDetails(true);
                                }}
                              >
                                <FileText className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedTest(test);
                                  setShowRunQC(true);
                                }}
                              >
                                <Beaker className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="instruments" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {instruments.map((instrument) => (
                <motion.div
                  key={instrument.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                >
                  <Card className="medical-card">
                    <CardHeader className="medical-header">
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <Activity className="w-5 h-5 text-primary" />
                          {instrument.name}
                        </CardTitle>
                        <Badge variant="outline" className={getStatusColor(instrument.status)}>
                          {getStatusIcon(instrument.status)}
                          <span className="ml-1">{instrument.status}</span>
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <Label>Model</Label>
                          <p className="font-medium">{instrument.model}</p>
                        </div>
                        <div>
                          <Label>Location</Label>
                          <p className="font-medium">{instrument.location}</p>
                        </div>
                      </div>
                      
                      <div className="text-sm">
                        <Label>Serial Number</Label>
                        <p className="font-medium">{instrument.serial_number}</p>
                      </div>

                      <Separator />

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Last Calibration</span>
                          <span>{new Date(instrument.last_calibration).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Next Calibration</span>
                          <span className="font-medium">
                            {new Date(instrument.next_calibration).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Last QC</span>
                          <span>{new Date(instrument.last_qc).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>QC Frequency</span>
                          <span>{instrument.qc_frequency}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1">
                          <Settings className="w-4 h-4 mr-1" />
                          Settings
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1">
                          <Calendar className="w-4 h-4 mr-1" />
                          Schedule
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>QC Trends and Analytics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert>
                  <BarChart3 className="h-4 w-4" />
                  <AlertDescription>
                    Quality control trends help identify systematic issues and ensure consistent test reliability.
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Daily QC Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Tests Run Today</span>
                          <span className="font-bold">{qcTests.length}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Pass Rate</span>
                          <span className="font-bold text-green-600">
                            {((passedTests / qcTests.length) * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Instruments Operational</span>
                          <span className="font-bold">{operationalInstruments}/{instruments.length}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Action Items</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {failedTests > 0 && (
                          <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                              {failedTests} QC test(s) failed - Immediate attention required
                            </AlertDescription>
                          </Alert>
                        )}
                        {warningTests > 0 && (
                          <Alert>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertDescription>
                              {warningTests} QC test(s) in warning range - Monitor closely
                            </AlertDescription>
                          </Alert>
                        )}
                        {instruments.filter(i => i.status === 'maintenance').length > 0 && (
                          <Alert>
                            <Settings className="h-4 w-4" />
                            <AlertDescription>
                              {instruments.filter(i => i.status === 'maintenance').length} instrument(s) under maintenance
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Test Details Dialog */}
      <Dialog open={showTestDetails} onOpenChange={setShowTestDetails}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>QC Test Details - {selectedTest?.control_name}</DialogTitle>
          </DialogHeader>
          {selectedTest && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Control Name</Label>
                  <p className="font-medium">{selectedTest.control_name}</p>
                </div>
                <div>
                  <Label>Test Type</Label>
                  <p className="font-medium">{selectedTest.test_type}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Lot Number</Label>
                  <p className="font-medium">{selectedTest.lot_number}</p>
                </div>
                <div>
                  <Label>Expiration Date</Label>
                  <p className="font-medium">{new Date(selectedTest.expiration_date).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Target Value</Label>
                  <p className="font-medium">{selectedTest.target_value} {selectedTest.unit}</p>
                </div>
                <div>
                  <Label>Acceptable Range</Label>
                  <p className="font-medium">
                    {selectedTest.acceptable_range.min} - {selectedTest.acceptable_range.max} {selectedTest.unit}
                  </p>
                </div>
                <div>
                  <Label>Warning Range</Label>
                  <p className="font-medium">
                    {selectedTest.warning_range.min} - {selectedTest.warning_range.max} {selectedTest.unit}
                  </p>
                </div>
              </div>

              <Separator />

              <div>
                <Label>Recent Results</Label>
                <div className="mt-2 space-y-2 max-h-48 overflow-y-auto">
                  {selectedTest.results.map((result) => (
                    <div key={result.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{result.result_value} {selectedTest.unit}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(result.run_date).toLocaleDateString()} by {result.operator}
                        </p>
                        {result.comment && (
                          <p className="text-sm text-muted-foreground italic">{result.comment}</p>
                        )}
                      </div>
                      <Badge variant="outline" className={getStatusColor(result.status)}>
                        {result.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTestDetails(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setShowTestDetails(false);
              setShowRunQC(true);
            }}>
              Run QC Test
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Run QC Dialog */}
      <Dialog open={showRunQC} onOpenChange={setShowRunQC}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Run QC Test - {selectedTest?.control_name}</DialogTitle>
          </DialogHeader>
          {selectedTest && (
            <form onSubmit={handleRunQC} className="space-y-4">
              <div>
                <Label>Target Value</Label>
                <p className="text-sm text-muted-foreground">
                  {selectedTest.target_value} {selectedTest.unit} (Range: {selectedTest.acceptable_range.min}-{selectedTest.acceptable_range.max})
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="result">Result Value</Label>
                <Input
                  id="result"
                  type="number"
                  step="0.01"
                  placeholder={`Enter result in ${selectedTest.unit}`}
                  value={qcForm.result_value}
                  onChange={(e) => setQCForm(prev => ({ ...prev, result_value: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment">Comment (Optional)</Label>
                <Textarea
                  id="comment"
                  placeholder="Add any relevant comments or observations"
                  value={qcForm.comment}
                  onChange={(e) => setQCForm(prev => ({ ...prev, comment: e.target.value }))}
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowRunQC(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Recording...' : 'Record Result'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}