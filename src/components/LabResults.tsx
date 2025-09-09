import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { toast } from "sonner@2.0.3";
import {
  TestTube,
  Calendar as CalendarIcon,
  Upload,
  FileText,
  AlertTriangle,
  Clock,
  CheckCircle,
  Search,
  Filter,
  Download,
  Eye,
  Plus,
  RefreshCw,
  User,
  Stethoscope,
  FlaskConical,
  Microscope,
  TrendingUp,
  Bell,
  X,
  PrinterIcon,
  ArrowLeft,
  Activity,
  Thermometer,
  Zap,
  Heart,
  Droplets,
  Edit,
  Send
} from "lucide-react";
import { format } from "date-fns";

interface LabResult {
  id: string;
  requestId: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  doctorId: string;
  doctorName: string;
  testName: string;
  testType: string;
  priority: "routine" | "urgent" | "critical";
  status: "pending" | "in_progress" | "completed" | "reviewed" | "sent";
  requestedAt: string;
  completedAt?: string;
  reviewedAt?: string;
  sentAt?: string;
  technician?: string;
  reviewer?: string;
  results: {
    parameters: {
      name: string;
      value: string | number;
      unit?: string;
      referenceRange: string;
      status: "normal" | "high" | "low" | "critical";
      flag?: string;
    }[];
    interpretation?: string;
    comments?: string;
    attachments?: string[];
  };
  qualityControl?: {
    passed: boolean;
    checkedBy: string;
    checkedAt: string;
    notes?: string;
  };
}

interface LabResultsProps {
  user: any;
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

const SAMPLE_LAB_RESULTS: LabResult[] = [
  {
    id: "RES001",
    requestId: "LAB001",  
    patientId: "P001",
    patientName: "John Smith",
    patientAge: 45,
    patientGender: "Male",
    doctorId: "D001",
    doctorName: "Dr. Sarah Johnson",
    testName: "Complete Blood Count (CBC)",
    testType: "Hematology",
    priority: "routine",
    status: "completed",
    requestedAt: "2024-01-15T08:30:00Z",
    completedAt: "2024-01-15T14:15:00Z",
    reviewedAt: "2024-01-15T15:30:00Z",
    technician: "Lab Tech Maria",
    reviewer: "Dr. Lab Director",
    results: {
      parameters: [
        { name: "White Blood Cell Count", value: 7.2, unit: "×10³/μL", referenceRange: "4.0-11.0", status: "normal" },
        { name: "Red Blood Cell Count", value: 4.8, unit: "×10⁶/μL", referenceRange: "4.2-5.4", status: "normal" },
        { name: "Hemoglobin", value: 14.5, unit: "g/dL", referenceRange: "12.0-16.0", status: "normal" },
        { name: "Hematocrit", value: 42.1, unit: "%", referenceRange: "36.0-46.0", status: "normal" },
        { name: "Platelet Count", value: 285, unit: "×10³/μL", referenceRange: "150-450", status: "normal" }
      ],
      interpretation: "All parameters within normal limits.",
      comments: "Complete blood count shows normal values across all parameters."
    },
    qualityControl: {
      passed: true,
      checkedBy: "QC Supervisor",
      checkedAt: "2024-01-15T14:30:00Z"
    }
  },
  {
    id: "RES002",
    requestId: "LAB002",
    patientId: "P002", 
    patientName: "Emily Davis",
    patientAge: 62,
    patientGender: "Female",
    doctorId: "D002",
    doctorName: "Dr. Michael Chen",
    testName: "Cardiac Enzyme Panel",
    testType: "Clinical Chemistry",
    priority: "urgent",
    status: "sent",
    requestedAt: "2024-01-15T09:15:00Z",
    completedAt: "2024-01-15T11:45:00Z",
    reviewedAt: "2024-01-15T12:15:00Z",
    sentAt: "2024-01-15T12:30:00Z",
    technician: "Lab Tech John",
    reviewer: "Dr. Clinical Pathologist",
    results: {
      parameters: [
        { name: "Troponin I", value: 0.8, unit: "ng/mL", referenceRange: "<0.04", status: "critical", flag: "H" },
        { name: "CK-MB", value: 15.2, unit: "ng/mL", referenceRange: "0.0-6.3", status: "high", flag: "H" },
        { name: "Total CK", value: 245, unit: "U/L", referenceRange: "30-200", status: "high", flag: "H" },
        { name: "LDH", value: 189, unit: "U/L", referenceRange: "140-280", status: "normal" }
      ],
      interpretation: "Elevated cardiac enzymes consistent with myocardial infarction. Immediate clinical correlation recommended.",
      comments: "CRITICAL: Significantly elevated troponin and CK-MB levels. Patient likely experiencing acute MI.",
      attachments: ["ecg_report.pdf"]
    },
    qualityControl: {
      passed: true,
      checkedBy: "QC Supervisor",
      checkedAt: "2024-01-15T11:50:00Z"
    }
  },
  {
    id: "RES003",
    requestId: "LAB004",
    patientId: "P004",
    patientName: "Lisa Anderson", 
    patientAge: 35,
    patientGender: "Female",
    doctorId: "D003",
    doctorName: "Dr. James Rodriguez",
    testName: "Lipid Panel",
    testType: "Clinical Chemistry",
    priority: "routine",
    status: "reviewed",
    requestedAt: "2024-01-14T11:00:00Z",
    completedAt: "2024-01-15T08:30:00Z",
    reviewedAt: "2024-01-15T09:45:00Z",
    technician: "Lab Tech Sarah",
    reviewer: "Dr. Clinical Chemistry",
    results: {
      parameters: [
        { name: "Total Cholesterol", value: 220, unit: "mg/dL", referenceRange: "<200", status: "high", flag: "H" },
        { name: "LDL Cholesterol", value: 140, unit: "mg/dL", referenceRange: "<100", status: "high", flag: "H" },
        { name: "HDL Cholesterol", value: 45, unit: "mg/dL", referenceRange: ">40", status: "normal" },
        { name: "Triglycerides", value: 180, unit: "mg/dL", referenceRange: "<150", status: "high", flag: "H" },
        { name: "Non-HDL Cholesterol", value: 175, unit: "mg/dL", referenceRange: "<130", status: "high", flag: "H" }
      ],
      interpretation: "Elevated cholesterol and triglycerides. Consider lifestyle modifications and possible statin therapy.",
      comments: "Patient shows dyslipidemia pattern with elevated total cholesterol, LDL, and triglycerides."
    },
    qualityControl: {
      passed: true,
      checkedBy: "QC Supervisor",
      checkedAt: "2024-01-15T08:45:00Z"
    }
  }
];

export function LabResults({ user, onNavigate, onBack, systemStatus }: LabResultsProps) {
  const [labResults, setLabResults] = useState<LabResult[]>(SAMPLE_LAB_RESULTS);
  const [filteredResults, setFilteredResults] = useState<LabResult[]>(SAMPLE_LAB_RESULTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [testTypeFilter, setTestTypeFilter] = useState("all");
  const [selectedResult, setSelectedResult] = useState<LabResult | null>(null);
  const [showResultDialog, setShowResultDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingResult, setEditingResult] = useState<LabResult | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  // Filter results
  useEffect(() => {
    let filtered = labResults;

    if (searchQuery) {
      filtered = filtered.filter(
        result =>
          result.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          result.requestId.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(result => result.status === statusFilter);
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter(result => result.priority === priorityFilter);
    }

    if (testTypeFilter !== "all") {
      filtered = filtered.filter(result => result.testType === testTypeFilter);
    }

    if (activeTab !== "all") {
      const now = new Date();
      const today = now.toDateString();
      const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      switch (activeTab) {
        case "today":
          filtered = filtered.filter(result => 
            result.completedAt && new Date(result.completedAt).toDateString() === today
          );
          break;
        case "week":
          filtered = filtered.filter(result => 
            result.completedAt && new Date(result.completedAt) >= thisWeek
          );
          break;
        case "critical":
          filtered = filtered.filter(result => 
            result.results.parameters.some(param => param.status === "critical")
          );
          break;
      }
    }

    setFilteredResults(filtered);
  }, [labResults, searchQuery, statusFilter, priorityFilter, testTypeFilter, activeTab]);

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
      in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
      completed: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
      reviewed: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300",
      sent: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getPriorityBadge = (priority: string) => {
    const variants = {
      routine: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
      urgent: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300",
      critical: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
    };
    return variants[priority as keyof typeof variants] || variants.routine;
  };

  const getParameterStatusIcon = (status: string) => {
    switch (status) {
      case "critical":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "high":
        return <TrendingUp className="h-4 w-4 text-orange-500" />;
      case "low":
        return <TrendingUp className="h-4 w-4 text-blue-500 rotate-180" />;
      default:
        return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
  };

  const handleSendResult = (resultId: string) => {
    const updatedResults = labResults.map(result => {
      if (result.id === resultId) {
        return {
          ...result,
          status: "sent" as const,
          sentAt: new Date().toISOString()
        };
      }
      return result;
    });
    
    setLabResults(updatedResults);
    toast.success("Result sent to doctor successfully");
  };

  const handlePrintResult = (result: LabResult) => {
    toast.info(`Printing lab result for ${result.patientName} - ${result.testName}`);
    // Print functionality would be implemented here
  };

  const handleDownloadResult = (result: LabResult) => {
    toast.info(`Downloading lab result for ${result.patientName} - ${result.testName}`);
    // Download functionality would be implemented here
  };

  const criticalResults = labResults.filter(result => 
    result.results.parameters.some(param => param.status === "critical")
  );
  const completedToday = labResults.filter(result => 
    result.completedAt && 
    new Date(result.completedAt).toDateString() === new Date().toDateString()
  );
  const pendingReview = labResults.filter(result => result.status === "completed");
  const abnormalResults = labResults.filter(result => 
    result.results.parameters.some(param => param.status === "high" || param.status === "low" || param.status === "critical")
  );

  return (
    <div className="min-h-screen bg-background p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="flex items-center gap-3">
                <TestTube className="h-8 w-8 text-primary" />
                Laboratory Results
              </h1>
              <p className="text-muted-foreground mt-1">
                View and manage lab test results
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                const criticalResult = criticalResults[0];
                if (criticalResult) {
                  setSelectedResult(criticalResult);
                  setShowResultDialog(true);
                } else {
                  toast.info("No critical results to review");
                }
              }}
              className="flex items-center gap-2"
            >
              <AlertTriangle className="h-4 w-4" />
              Review Critical
            </Button>
            <Button
              onClick={() => {
                toast.info("Generating lab results report...");
              }}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              Generate Report
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="medical-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{completedToday.length}</div>
                <p className="text-xs text-muted-foreground">
                  Results ready for review
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="medical-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{pendingReview.length}</div>
                <p className="text-xs text-muted-foreground">
                  Awaiting physician review
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="medical-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Critical Results</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{criticalResults.length}</div>
                <p className="text-xs text-muted-foreground">
                  Require immediate attention
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="medical-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Abnormal Results</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{abnormalResults.length}</div>
                <p className="text-xs text-muted-foreground">
                  Outside reference ranges
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All Results</TabsTrigger>
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="critical">Critical</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-6">
            {/* Filters */}
            <Card className="medical-card">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by patient, test, doctor, or ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="reviewed">Reviewed</SelectItem>
                      <SelectItem value="sent">Sent</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="routine">Routine</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={testTypeFilter} onValueChange={setTestTypeFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Test Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="Hematology">Hematology</SelectItem>
                      <SelectItem value="Clinical Chemistry">Clinical Chemistry</SelectItem>
                      <SelectItem value="Microbiology">Microbiology</SelectItem>
                      <SelectItem value="Immunology">Immunology</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Results Table */}
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Lab Results ({filteredResults.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Result ID</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Test Name</TableHead>
                        <TableHead>Doctor</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Completed</TableHead>
                        <TableHead>Critical Values</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredResults.map((result) => (
                        <TableRow key={result.id}>
                          <TableCell className="font-medium">{result.id}</TableCell>
                          <TableCell>
                            <div>
                              <div>{result.patientName}</div>
                              <div className="text-sm text-muted-foreground">
                                {result.patientAge}y, {result.patientGender}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div>{result.testName}</div>
                              <div className="text-sm text-muted-foreground">{result.testType}</div>
                            </div>
                          </TableCell>
                          <TableCell>{result.doctorName}</TableCell>
                          <TableCell>
                            <Badge className={getPriorityBadge(result.priority)}>
                              {result.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(result.status)}>
                              {result.status.replace("_", " ")}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {result.completedAt 
                              ? format(new Date(result.completedAt), "MMM dd, yyyy HH:mm")
                              : "-"
                            }
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              {result.results.parameters.filter(p => p.status === "critical").length > 0 && (
                                <div className="flex items-center gap-1 text-red-600">
                                  <AlertTriangle className="h-3 w-3" />
                                  <span className="text-xs">
                                    {result.results.parameters.filter(p => p.status === "critical").length}
                                  </span>
                                </div>
                              )}
                              {result.results.parameters.filter(p => p.status === "high" || p.status === "low").length > 0 && (
                                <div className="flex items-center gap-1 text-orange-600">
                                  <TrendingUp className="h-3 w-3" />
                                  <span className="text-xs">
                                    {result.results.parameters.filter(p => p.status === "high" || p.status === "low").length}
                                  </span>
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedResult(result);
                                  setShowResultDialog(true);
                                }}
                                className="flex items-center gap-1"
                              >
                                <Eye className="h-3 w-3" />
                                View
                              </Button>
                              {result.status === "completed" || result.status === "reviewed" ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleSendResult(result.id)}
                                  className="flex items-center gap-1"
                                >
                                  <Send className="h-3 w-3" />
                                  Send
                                </Button>
                              ) : null}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handlePrintResult(result)}
                                className="flex items-center gap-1"
                              >
                                <PrinterIcon className="h-3 w-3" />
                                Print
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Result Detail Dialog */}
        <Dialog open={showResultDialog} onOpenChange={setShowResultDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <TestTube className="h-5 w-5" />
                Lab Result Details
              </DialogTitle>
            </DialogHeader>
            {selectedResult && (
              <div className="space-y-6">
                {/* Patient & Test Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Patient Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div><strong>Name:</strong> {selectedResult.patientName}</div>
                      <div><strong>Age:</strong> {selectedResult.patientAge} years</div>
                      <div><strong>Gender:</strong> {selectedResult.patientGender}</div>
                      <div><strong>Patient ID:</strong> {selectedResult.patientId}</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Test Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div><strong>Test:</strong> {selectedResult.testName}</div>
                      <div><strong>Type:</strong> {selectedResult.testType}</div>
                      <div><strong>Doctor:</strong> {selectedResult.doctorName}</div>
                      <div><strong>Priority:</strong> 
                        <Badge className={`ml-2 ${getPriorityBadge(selectedResult.priority)}`}>
                          {selectedResult.priority}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Test Results */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Test Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Parameter</TableHead>
                            <TableHead>Value</TableHead>
                            <TableHead>Unit</TableHead>
                            <TableHead>Reference Range</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Flag</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedResult.results.parameters.map((param, index) => (
                            <TableRow key={index}>
                              <TableCell className="font-medium">{param.name}</TableCell>
                              <TableCell>{param.value}</TableCell>
                              <TableCell>{param.unit || "-"}</TableCell>
                              <TableCell>{param.referenceRange}</TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  {getParameterStatusIcon(param.status)}
                                  <span className={
                                    param.status === "critical" ? "text-red-600 font-medium" :
                                    param.status === "high" || param.status === "low" ? "text-orange-600" :
                                    "text-green-600"
                                  }>
                                    {param.status}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>{param.flag || "-"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                {/* Interpretation & Comments */}
                {(selectedResult.results.interpretation || selectedResult.results.comments) && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Clinical Interpretation</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {selectedResult.results.interpretation && (
                        <div>
                          <h4 className="font-medium mb-2">Interpretation:</h4>
                          <p className="text-sm">{selectedResult.results.interpretation}</p>
                        </div>
                      )}
                      {selectedResult.results.comments && (
                        <div>
                          <h4 className="font-medium mb-2">Comments:</h4>
                          <p className="text-sm">{selectedResult.results.comments}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Quality Control & Timestamps */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Quality Control</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {selectedResult.qualityControl ? (
                        <>
                          <div><strong>Status:</strong> 
                            <Badge className={`ml-2 ${selectedResult.qualityControl.passed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {selectedResult.qualityControl.passed ? 'Passed' : 'Failed'}
                            </Badge>
                          </div>
                          <div><strong>Checked By:</strong> {selectedResult.qualityControl.checkedBy}</div>
                          <div><strong>Checked At:</strong> {format(new Date(selectedResult.qualityControl.checkedAt), "MMM dd, yyyy HH:mm")}</div>
                          {selectedResult.qualityControl.notes && (
                            <div><strong>Notes:</strong> {selectedResult.qualityControl.notes}</div>
                          )}
                        </>
                      ) : (
                        <div className="text-muted-foreground">No QC data available</div>
                      )}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Processing Timeline</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div><strong>Requested:</strong> {format(new Date(selectedResult.requestedAt), "MMM dd, yyyy HH:mm")}</div>
                      {selectedResult.completedAt && (
                        <div><strong>Completed:</strong> {format(new Date(selectedResult.completedAt), "MMM dd, yyyy HH:mm")}</div>
                      )}
                      {selectedResult.reviewedAt && (
                        <div><strong>Reviewed:</strong> {format(new Date(selectedResult.reviewedAt), "MMM dd, yyyy HH:mm")}</div>
                      )}
                      {selectedResult.sentAt && (
                        <div><strong>Sent:</strong> {format(new Date(selectedResult.sentAt), "MMM dd, yyyy HH:mm")}</div>
                      )}
                      {selectedResult.technician && (
                        <div><strong>Technician:</strong> {selectedResult.technician}</div>
                      )}
                      {selectedResult.reviewer && (
                        <div><strong>Reviewer:</strong> {selectedResult.reviewer}</div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => handlePrintResult(selectedResult)}
                    className="flex items-center gap-2"
                  >
                    <PrinterIcon className="h-4 w-4" />
                    Print Report
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleDownloadResult(selectedResult)}
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download PDF
                  </Button>
                  {selectedResult.status === "completed" || selectedResult.status === "reviewed" ? (
                    <Button
                      onClick={() => {
                        handleSendResult(selectedResult.id);
                        setShowResultDialog(false);
                      }}
                      className="flex items-center gap-2"
                    >
                      <Send className="h-4 w-4" />
                      Send to Doctor
                    </Button>
                  ) : null}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
}