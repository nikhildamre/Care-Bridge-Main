import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { TestTube, Clipboard, AlertTriangle, Shield, Plus, Search, Filter, Clock, CheckCircle2, Activity, Users, Timer, Eye, Download } from "lucide-react";
import { DashboardProps, LabOrder, LabTest } from '../types';
import { cardVariants, statsCardVariants } from '../utils/animations';
import { getStatusColor, formatDateTime, getPriorityColor } from '../utils/helpers';

export function LabDashboard({ user, patients, onNavigate, onBack }: DashboardProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [labOrders, setLabOrders] = useState<LabOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    // Mock lab orders data
    const mockLabOrders: LabOrder[] = [
      {
        id: 'L001',
        orderNumber: 'LAB20240126001',
        patientId: 'P001',
        patientName: 'John Smith',
        patientMRN: 'MRN001234',
        orderedBy: 'Dr. Sarah Johnson',
        orderDate: '2024-01-26T08:00:00Z',
        priority: 'routine',
        status: 'processing',
        collectionDate: '2024-01-26T09:30:00Z',
        collectedBy: 'Nancy Thompson, RN',
        processingStarted: '2024-01-26T10:00:00Z',
        tests: [
          {
            id: 'T001',
            code: 'CBC',
            name: 'Complete Blood Count',
            category: 'Hematology',
            status: 'in_progress',
            technician: user.profile?.firstName || 'Lab Tech'
          },
          {
            id: 'T002',
            code: 'CMP',
            name: 'Comprehensive Metabolic Panel',
            category: 'Chemistry',
            status: 'completed',
            result: { glucose: 95, bun: 18, creatinine: 1.1 },
            technician: user.profile?.firstName || 'Lab Tech',
            completedAt: '2024-01-26T11:30:00Z'
          }
        ]
      },
      {
        id: 'L002',
        orderNumber: 'LAB20240126002',
        patientId: 'P002',
        patientName: 'Maria Garcia',
        patientMRN: 'MRN001235',
        orderedBy: 'Dr. Michael Chen',
        orderDate: '2024-01-26T09:15:00Z',
        priority: 'urgent',
        status: 'collected',
        collectionDate: '2024-01-26T10:00:00Z',
        collectedBy: 'Mike Rodriguez, Phlebotomist',
        tests: [
          {
            id: 'T003',
            code: 'BNP',
            name: 'B-type Natriuretic Peptide',
            category: 'Cardiology',
            status: 'pending'
          }
        ]
      }
    ];
    setLabOrders(mockLabOrders);
  }, [user]);

  const todayOrders = labOrders.filter(order => 
    new Date(order.orderDate).toDateString() === new Date().toDateString()
  );
  const pendingOrders = labOrders.filter(order => order.status === 'pending' || order.status === 'collected');
  const processingOrders = labOrders.filter(order => order.status === 'processing');
  const completedToday = labOrders.filter(order => 
    order.status === 'completed' && 
    new Date(order.completedDate || order.orderDate).toDateString() === new Date().toDateString()
  );

  const statCards = [
    { title: "Today's Orders", value: todayOrders.length, icon: TestTube, color: "blue", trend: "+5 from yesterday" },
    { title: "Pending Processing", value: pendingOrders.length, icon: Clock, color: "orange", trend: "Awaiting technician" },
    { title: "In Progress", value: processingOrders.length, icon: Activity, color: "purple", trend: "Being processed" },
    { title: "Completed Today", value: completedToday.length, icon: CheckCircle2, color: "green", trend: "Ready for review" }
  ];

  const filteredOrders = labOrders.filter(order => {
    const matchesSearch = order.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h1>Lab Dashboard</h1>
          <p className="text-muted-foreground">Laboratory management and test processing</p>
        </div>
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button><Plus className="w-4 h-4 mr-2" />New Order</Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button variant="outline"><Shield className="w-4 h-4 mr-2" />Quality Control</Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            custom={index}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            whileHover="hover"
            whileTap="tap"
          >
            <motion.div variants={statsCardVariants}>
              <Card className="medical-card">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                      <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.trend}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="queue">Lab Queue</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="quality">Quality Control</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Priority Orders */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-cb-600" />
                    Priority Orders
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {labOrders.filter(order => order.priority === 'urgent' || order.priority === 'stat').slice(0, 5).map((order) => (
                    <div key={order.id} className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{order.patientName}</p>
                          <p className="text-sm text-muted-foreground">{order.orderNumber}</p>
                          <p className="text-sm text-muted-foreground">{order.tests.length} tests</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className={getPriorityColor(order.priority)}>
                            {order.priority}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDateTime(order.orderDate)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Results */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Clipboard className="w-5 h-5 text-cb-600" />
                    Recent Results
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {labOrders.filter(order => order.status === 'completed').slice(0, 5).map((order) => (
                    <div key={order.id} className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{order.patientName}</p>
                          <p className="text-sm text-muted-foreground">{order.orderNumber}</p>
                          <p className="text-sm text-green-600">Results available</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className="status-completed">Completed</Badge>
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="queue" className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <TestTube className="w-5 h-5 text-cb-600" />
                    Lab Order Queue
                  </CardTitle>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search orders..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Filter status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="collected">Collected</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <AnimatePresence>
                    {filteredOrders.map((order, index) => (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="text-center min-w-[80px]">
                              <div className="font-medium">{order.orderNumber}</div>
                              <div className="text-xs text-muted-foreground">
                                {formatDateTime(order.orderDate)}
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <p className="font-medium text-lg">{order.patientName}</p>
                                <Badge variant="outline" className={getStatusColor(order.status)}>
                                  {order.status}
                                </Badge>
                                <Badge variant="outline" className={getPriorityColor(order.priority)}>
                                  {order.priority}
                                </Badge>
                              </div>
                              <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                                <div>
                                  <p><strong>MRN:</strong> {order.patientMRN}</p>
                                  <p><strong>Ordered by:</strong> {order.orderedBy}</p>
                                </div>
                                <div>
                                  <p><strong>Tests:</strong> {order.tests.length}</p>
                                  <p><strong>Collection:</strong> {order.collectionDate ? formatDateTime(order.collectionDate) : 'Pending'}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Download className="w-4 h-4" />
                              </Button>
                            </div>
                            {order.status === 'collected' && (
                              <Button size="sm">
                                <Timer className="w-4 h-4 mr-2" />
                                Start Processing
                              </Button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Clipboard className="w-5 h-5 text-cb-600" />
                  Test Results Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <TestTube className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Results Management</h3>
                  <p>Detailed results entry and review interface coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="quality" className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-cb-600" />
                  Quality Control Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Shield className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Quality Control</h3>
                  <p>Quality control tracking and management interface coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}