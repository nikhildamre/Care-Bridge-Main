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
  X
} from "lucide-react";
import { format } from "date-fns";

interface LabRequest {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  testName: string;
  testType: string;
  priority: "routine" | "urgent" | "critical";
  status: "pending" | "in_progress" | "completed" | "cancelled";
  requestedAt: string;
  completedAt?: string;
  reportFile?: string;
  notes?: string;
  results?: any;
  patientAge: number;
  patientGender: string;
}

interface LabModuleProps {
  user: any;
  onNavigate: (view: string, data?: any) => void;
  systemStatus?: any;
}

const SAMPLE_LAB_REQUESTS: LabRequest[] = [
  {
    id: "LAB001",
    patientId: "P001",
    patientName: "John Smith",
    doctorId: "D001",
    doctorName: "Dr. Sarah Johnson",
    testName: "Complete Blood Count (CBC)",
    testType: "Hematology",
    priority: "routine",
    status: "pending",
    requestedAt: "2024-01-15T08:30:00Z",
    patientAge: 45,
    patientGender: "Male"
  },
  {
    id: "LAB002",
    patientId: "P002",
    patientName: "Emily Davis",
    doctorId: "D002",
    doctorName: "Dr. Michael Chen",
    testName: "Cardiac Enzyme Panel",
    testType: "Clinical Chemistry",
    priority: "urgent",
    status: "in_progress",
    requestedAt: "2024-01-15T09:15:00Z",
    patientAge: 62,
    patientGender: "Female"
  },
  {
    id: "LAB003",
    patientId: "P003",
    patientName: "Robert Wilson",
    doctorId: "D001",
    doctorName: "Dr. Sarah Johnson",
    testName: "Blood Culture",
    testType: "Microbiology",
    priority: "critical",
    status: "completed",
    requestedAt: "2024-01-14T14:20:00Z",
    completedAt: "2024-01-15T10:45:00Z",
    reportFile: "blood_culture_report.pdf",
    results: { result: "Negative", organism: "None detected" },
    patientAge: 78,
    patientGender: "Male"
  },
  {
    id: "LAB004",
    patientId: "P004",
    patientName: "Lisa Anderson",
    doctorId: "D003",
    doctorName: "Dr. James Rodriguez",
    testName: "Lipid Panel",
    testType: "Clinical Chemistry",
    priority: "routine",
    status: "completed",
    requestedAt: "2024-01-14T11:00:00Z",
    completedAt: "2024-01-15T08:30:00Z",
    reportFile: "lipid_panel_report.pdf",
    results: {
      totalCholesterol: 220,
      ldl: 140,
      hdl: 45,
      triglycerides: 180
    },
    patientAge: 35,
    patientGender: "Female"
  }
];

const TEST_TYPES = [
  "Hematology",
  "Clinical Chemistry",
  "Microbiology",
  "Immunology",
  "Molecular Diagnostics",
  "Pathology",
  "Toxicology"
];

const COMMON_TESTS = [
  "Complete Blood Count (CBC)",
  "Basic Metabolic Panel",
  "Comprehensive Metabolic Panel",
  "Lipid Panel",
  "Liver Function Tests",
  "Thyroid Function Tests",
  "Cardiac Enzyme Panel",
  "Hemoglobin A1C",
  "Urinalysis",
  "Blood Culture",
  "Strep Test",
  "COVID-19 PCR",
  "Pregnancy Test"
];

export function LabModule({ user, onNavigate, systemStatus }: LabModuleProps) {
  const [labRequests, setLabRequests] = useState<LabRequest[]>(SAMPLE_LAB_REQUESTS);
  const [filteredRequests, setFilteredRequests] = useState<LabRequest[]>(SAMPLE_LAB_REQUESTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<LabRequest | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [uploadingRequest, setUploadingRequest] = useState<LabRequest | null>(null);
  const [newRequest, setNewRequest] = useState({
    patientName: "",
    doctorName: "",
    testName: "",
    testType: "",
    priority: "routine" as const,
    notes: ""
  });
  const [uploadData, setUploadData] = useState({
    results: "",
    notes: "",
    reportFile: null as File | null
  });

  // Filter requests based on search and filters
  useEffect(() => {
    let filtered = labRequests;

    if (searchQuery) {
      filtered = filtered.filter(
        request =>
          request.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          request.testName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          request.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          request.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(request => request.status === statusFilter);
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter(request => request.priority === priorityFilter);
    }

    setFilteredRequests(filtered);
  }, [labRequests, searchQuery, statusFilter, priorityFilter]);

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
      in_progress: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
      completed: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
      cancelled: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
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

  const handleCreateRequest = () => {
    if (!newRequest.patientName || !newRequest.testName) {
      toast.error("Please fill in all required fields");
      return;
    }

    const request: LabRequest = {
      id: `LAB${String(labRequests.length + 1).padStart(3, '0')}`,
      patientId: `P${String(labRequests.length + 1).padStart(3, '0')}`,
      patientName: newRequest.patientName,
      doctorId: user?.id || "D001",
      doctorName: newRequest.doctorName || user?.name || "Unknown Doctor",
      testName: newRequest.testName,
      testType: newRequest.testType || "General",
      priority: newRequest.priority,
      status: "pending",
      requestedAt: new Date().toISOString(),
      notes: newRequest.notes,
      patientAge: 45,
      patientGender: "Unknown"
    };

    setLabRequests([request, ...labRequests]);
    setNewRequest({
      patientName: "",
      doctorName: "",
      testName: "",
      testType: "",
      priority: "routine",
      notes: ""
    });
    setShowCreateDialog(false);
    toast.success("Lab request created successfully");
  };

  const handleUploadResults = () => {
    if (!uploadingRequest || !uploadData.results) {
      toast.error("Please provide test results");
      return;
    }

    const updatedRequests = labRequests.map(request => {
      if (request.id === uploadingRequest.id) {
        return {
          ...request,
          status: "completed" as const,
          completedAt: new Date().toISOString(),
          results: { result: uploadData.results },
          notes: uploadData.notes || request.notes,
          reportFile: uploadData.reportFile?.name || `${request.testName}_report.pdf`
        };
      }
      return request;
    });

    setLabRequests(updatedRequests);
    setUploadingRequest(null);
    setUploadData({ results: "", notes: "", reportFile: null });
    setShowUploadDialog(false);
    toast.success("Test results uploaded successfully");
  };

  const handleUpdateStatus = (requestId: string, newStatus: string) => {
    const updatedRequests = labRequests.map(request => {
      if (request.id === requestId) {
        return { ...request, status: newStatus as any };
      }
      return request;
    });
    setLabRequests(updatedRequests);
    toast.success(`Request ${newStatus === "cancelled" ? "cancelled" : "updated"} successfully`);
  };

  const pendingCount = labRequests.filter(r => r.status === "pending").length;
  const completedTodayCount = labRequests.filter(r => 
    r.status === "completed" && 
    r.completedAt && 
    new Date(r.completedAt).toDateString() === new Date().toDateString()
  ).length;
  const urgentCount = labRequests.filter(r => r.priority === "urgent" || r.priority === "critical").length;
  const delayedCount = labRequests.filter(r => 
    r.status === "pending" && 
    new Date(r.requestedAt) < new Date(Date.now() - 24 * 60 * 60 * 1000)
  ).length;

  return (
    <div className="min-h-screen bg-background p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto space-y-6"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-3">
              <FlaskConical className="h-8 w-8 text-primary" />
              Laboratory Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage lab tests, results, and patient reports
            </p>
          </div>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            New Lab Request
          </Button>
        </div>

        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="requests">Lab Requests</TabsTrigger>
            <TabsTrigger value="history">Patient History</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            {/* Dashboard Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="medical-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending Lab Tests</CardTitle>
                    <TestTube className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{pendingCount}</div>
                    <p className="text-xs text-muted-foreground">
                      {urgentCount} urgent/critical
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
                    <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">{completedTodayCount}</div>
                    <p className="text-xs text-muted-foreground">
                      Tests completed today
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
                    <CardTitle className="text-sm font-medium">Urgent Tests</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-600">{urgentCount}</div>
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
                    <CardTitle className="text-sm font-medium">Delayed Reports</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600">{delayedCount}</div>
                    <p className="text-xs text-muted-foreground">
                      Overdue by 24+ hours
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Quick Actions */}
            <Card className="medical-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowCreateDialog(true)}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Create Lab Request
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const pendingRequest = labRequests.find(r => r.status === "pending");
                    if (pendingRequest) {
                      setUploadingRequest(pendingRequest);
                      setShowUploadDialog(true);
                    } else {
                      toast.info("No pending requests to upload results for");
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Upload Test Report
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const urgentRequest = labRequests.find(r => r.priority === "urgent" || r.priority === "critical");
                    if (urgentRequest) {
                      toast.info(`Urgent test: ${urgentRequest.testName} for ${urgentRequest.patientName}`);
                    } else {
                      toast.info("No urgent tests currently");
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <AlertTriangle className="h-4 w-4" />
                  Mark Test as Urgent
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onNavigate("results")}
                  className="flex items-center gap-2"
                >
                  <Eye className="h-4 w-4" />
                  View Results
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const completedRequest = labRequests.find(r => r.status === "completed" && r.reportFile);
                    if (completedRequest) {
                      toast.info(`Notified Dr. ${completedRequest.doctorName} about ${completedRequest.testName} results`);
                    } else {
                      toast.info("No completed reports to notify about");
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <Bell className="h-4 w-4" />
                  Notify Doctor
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests" className="space-y-6">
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
                      <SelectItem value="cancelled">Cancelled</SelectItem>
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
                </div>
              </CardContent>
            </Card>

            {/* Requests Table */}
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Lab Requests ({filteredRequests.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Request ID</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Test Name</TableHead>
                        <TableHead>Doctor</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Requested Date</TableHead>
                        <TableHead>Completed Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell className="font-medium">{request.id}</TableCell>
                          <TableCell>
                            <div>
                              <div>{request.patientName}</div>
                              <div className="text-sm text-muted-foreground">
                                {request.patientAge}y, {request.patientGender}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div>{request.testName}</div>
                              <div className="text-sm text-muted-foreground">{request.testType}</div>
                            </div>
                          </TableCell>
                          <TableCell>{request.doctorName}</TableCell>
                          <TableCell>
                            <Badge className={getPriorityBadge(request.priority)}>
                              {request.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(request.status)}>
                              {request.status.replace("_", " ")}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {format(new Date(request.requestedAt), "MMM dd, yyyy HH:mm")}
                          </TableCell>
                          <TableCell>
                            {request.completedAt 
                              ? format(new Date(request.completedAt), "MMM dd, yyyy HH:mm")
                              : "-"
                            }
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {request.status === "pending" || request.status === "in_progress" ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setUploadingRequest(request);
                                    setShowUploadDialog(true);
                                  }}
                                  className="flex items-center gap-1"
                                >
                                  <Upload className="h-3 w-3" />
                                  Upload
                                </Button>
                              ) : null}
                              {request.status === "completed" && request.reportFile ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedRequest(request);
                                    toast.info(`Viewing results for ${request.testName}`);
                                  }}
                                  className="flex items-center gap-1"
                                >
                                  <Eye className="h-3 w-3" />
                                  View
                                </Button>
                              ) : null}
                              {request.status === "pending" ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleUpdateStatus(request.id, "cancelled")}
                                  className="flex items-center gap-1 text-red-600 hover:text-red-700"
                                >
                                  <X className="h-3 w-3" />
                                  Cancel
                                </Button>
                              ) : null}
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

          <TabsContent value="history" className="space-y-6">
            <Card className="medical-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Patient Lab History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input
                    placeholder="Search patient by name or ID..."
                    className="max-w-md"
                  />
                  <div className="text-center py-12 text-muted-foreground">
                    Select a patient to view their lab history
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card className="medical-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Lab Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {delayedCount > 0 && (
                    <div className="p-4 border border-red-200 bg-red-50 rounded-lg dark:border-red-800 dark:bg-red-900/20">
                      <div className="flex items-center gap-2 text-red-800 dark:text-red-300">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="font-medium">Overdue Reports</span>
                      </div>
                      <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                        {delayedCount} lab test(s) are overdue by more than 24 hours
                      </p>
                    </div>
                  )}
                  {urgentCount > 0 && (
                    <div className="p-4 border border-orange-200 bg-orange-50 rounded-lg dark:border-orange-800 dark:bg-orange-900/20">
                      <div className="flex items-center gap-2 text-orange-800 dark:text-orange-300">
                        <Clock className="h-4 w-4" />
                        <span className="font-medium">Urgent Tests</span>
                      </div>
                      <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                        {urgentCount} urgent/critical test(s) require immediate attention
                      </p>
                    </div>
                  )}
                  {completedTodayCount > 0 && (
                    <div className="p-4 border border-green-200 bg-green-50 rounded-lg dark:border-green-800 dark:bg-green-900/20">
                      <div className="flex items-center gap-2 text-green-800 dark:text-green-300">
                        <CheckCircle className="h-4 w-4" />
                        <span className="font-medium">Tests Completed</span>
                      </div>
                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                        {completedTodayCount} test(s) completed today - doctors have been notified
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Create Request Dialog */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Lab Request</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="patientName">Patient Name *</Label>
                <Input
                  id="patientName"
                  value={newRequest.patientName}
                  onChange={(e) => setNewRequest({...newRequest, patientName: e.target.value})}
                  placeholder="Enter patient name"
                />
              </div>
              <div>
                <Label htmlFor="doctorName">Requesting Doctor</Label>
                <Input
                  id="doctorName"
                  value={newRequest.doctorName}
                  onChange={(e) => setNewRequest({...newRequest, doctorName: e.target.value})}
                  placeholder="Dr. name (optional)"
                />
              </div>
              <div>
                <Label htmlFor="testName">Test Name *</Label>
                <Select
                  value={newRequest.testName}
                  onValueChange={(value) => setNewRequest({...newRequest, testName: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select test" />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMON_TESTS.map((test) => (
                      <SelectItem key={test} value={test}>{test}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="testType">Test Type</Label>
                <Select
                  value={newRequest.testType}
                  onValueChange={(value) => setNewRequest({...newRequest, testType: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {TEST_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={newRequest.priority}
                  onValueChange={(value) => setNewRequest({...newRequest, priority: value as any})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="routine">Routine</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={newRequest.notes}
                  onChange={(e) => setNewRequest({...newRequest, notes: e.target.value})}
                  placeholder="Additional notes or instructions"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateRequest}>
                  Create Request
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Upload Results Dialog */}
        <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Upload Test Results</DialogTitle>
            </DialogHeader>
            {uploadingRequest && (
              <div className="space-y-4">
                <div className="p-3 bg-muted rounded-lg">
                  <div className="font-medium">{uploadingRequest.testName}</div>
                  <div className="text-sm text-muted-foreground">
                    Patient: {uploadingRequest.patientName}
                  </div>
                </div>
                <div>
                  <Label htmlFor="results">Test Results *</Label>
                  <Textarea
                    id="results"
                    value={uploadData.results}
                    onChange={(e) => setUploadData({...uploadData, results: e.target.value})}
                    placeholder="Enter test results or findings"
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="uploadNotes">Lab Notes</Label>
                  <Textarea
                    id="uploadNotes"
                    value={uploadData.notes}
                    onChange={(e) => setUploadData({...uploadData, notes: e.target.value})}
                    placeholder="Additional notes or comments"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="reportFile">Report File (Optional)</Label>
                  <Input
                    id="reportFile"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setUploadData({...uploadData, reportFile: e.target.files?.[0] || null})}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleUploadResults}>
                    Upload Results
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
}