import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Pill, Package, CheckCircle, AlertTriangle, Plus, Search, Clock, TrendingDown, Users, Activity, Eye, FileText } from "lucide-react";
import { DashboardProps, Prescription } from '../types';
import { cardVariants, statsCardVariants } from '../utils/animations';
import { getStatusColor, formatDateTime, getPriorityColor } from '../utils/helpers';

interface InventoryItem {
  id: string;
  name: string;
  genericName: string;
  strength: string;
  form: string;
  manufacturer: string;
  ndc: string;
  lotNumber: string;
  expirationDate: string;
  quantityOnHand: number;
  reorderLevel: number;
  unitCost: number;
  location: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock' | 'expired';
}

export function PharmacyDashboard({ user, patients, onNavigate, onBack }: DashboardProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    // Mock prescriptions data
    const mockPrescriptions: Prescription[] = [
      {
        id: 'RX001',
        patientId: 'P001',
        patientName: 'John Smith',
        medication: 'Lisinopril',
        strength: '10mg',
        dosage: '1 tablet',
        route: 'Oral',
        frequency: 'Once daily',
        duration: '30 days',
        quantity: 30,
        refills: 5,
        prescribedBy: 'Dr. Sarah Johnson',
        prescribedDate: '2024-01-26T10:00:00Z',
        status: 'active',
        patientInstructions: 'Take with food. Monitor blood pressure.'
      },
      {
        id: 'RX002',
        patientId: 'P002',
        patientName: 'Maria Garcia',
        medication: 'Albuterol',
        strength: '90mcg',
        dosage: '2 puffs',
        route: 'Inhaled',
        frequency: 'Every 4-6 hours as needed',
        duration: '30 days',
        quantity: 1,
        refills: 2,
        prescribedBy: 'Dr. Michael Chen',
        prescribedDate: '2024-01-26T11:30:00Z',
        status: 'active',
        patientInstructions: 'Use as rescue inhaler for shortness of breath.'
      }
    ];

    // Mock inventory data
    const mockInventory: InventoryItem[] = [
      {
        id: 'INV001',
        name: 'Lisinopril',
        genericName: 'Lisinopril',
        strength: '10mg',
        form: 'Tablet',
        manufacturer: 'Generic Pharma',
        ndc: '12345-678-90',
        lotNumber: 'LOT123456',
        expirationDate: '2025-12-31',
        quantityOnHand: 250,
        reorderLevel: 100,
        unitCost: 0.15,
        location: 'A1-B2',
        status: 'in_stock'
      },
      {
        id: 'INV002',
        name: 'Albuterol HFA',
        genericName: 'Albuterol Sulfate',
        strength: '90mcg',
        form: 'Inhaler',
        manufacturer: 'Respiratory Inc',
        ndc: '98765-432-10',
        lotNumber: 'LOT789012',
        expirationDate: '2024-08-15',
        quantityOnHand: 15,
        reorderLevel: 25,
        unitCost: 35.50,
        location: 'C3-D1',
        status: 'low_stock'
      }
    ];

    setPrescriptions(mockPrescriptions);
    setInventory(mockInventory);
  }, []);

  const todayPrescriptions = prescriptions.filter(rx => 
    new Date(rx.prescribedDate).toDateString() === new Date().toDateString()
  );
  const activePrescriptions = prescriptions.filter(rx => rx.status === 'active');
  const lowStockItems = inventory.filter(item => item.status === 'low_stock' || item.quantityOnHand <= item.reorderLevel);
  const expiringSoon = inventory.filter(item => {
    const expDate = new Date(item.expirationDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expDate <= thirtyDaysFromNow;
  });

  const statCards = [
    { title: "Active Prescriptions", value: activePrescriptions.length, icon: Pill, color: "blue", trend: `${todayPrescriptions.length} new today` },
    { title: "Low Stock Items", value: lowStockItems.length, icon: Package, color: "orange", trend: "Needs reordering" },
    { title: "Expiring Soon", value: expiringSoon.length, icon: Clock, color: "red", trend: "Within 30 days" },
    { title: "Dispensed Today", value: 8, icon: CheckCircle, color: "green", trend: "Completed fills" }
  ];

  const filteredPrescriptions = prescriptions.filter(rx => {
    const matchesSearch = rx.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         rx.medication.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || rx.status === filterStatus;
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
          <h1>Pharmacy Dashboard</h1>
          <p className="text-muted-foreground">Prescription management and inventory control</p>
        </div>
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button><Plus className="w-4 h-4 mr-2" />New Prescription</Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button variant="outline"><Package className="w-4 h-4 mr-2" />Inventory</Button>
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
          <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="dispensing">Dispensing</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Urgent Actions */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-cb-600" />
                    Urgent Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {lowStockItems.slice(0, 3).map((item) => (
                    <div key={item.id} className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-orange-800">{item.name}</p>
                          <p className="text-sm text-orange-600">{item.strength} - {item.form}</p>
                          <p className="text-sm text-orange-600">Only {item.quantityOnHand} remaining</p>
                        </div>
                        <Badge className="bg-orange-100 text-orange-800">Low Stock</Badge>
                      </div>
                    </div>
                  ))}
                  {expiringSoon.slice(0, 2).map((item) => (
                    <div key={item.id} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-red-800">{item.name}</p>
                          <p className="text-sm text-red-600">Expires: {new Date(item.expirationDate).toLocaleDateString()}</p>
                          <p className="text-sm text-red-600">Lot: {item.lotNumber}</p>
                        </div>
                        <Badge className="bg-red-100 text-red-800">Expiring</Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Prescriptions */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Pill className="w-5 h-5 text-cb-600" />
                    Recent Prescriptions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {prescriptions.slice(0, 5).map((prescription) => (
                    <div key={prescription.id} className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{prescription.medication}</p>
                          <p className="text-sm text-muted-foreground">{prescription.patientName}</p>
                          <p className="text-sm text-muted-foreground">
                            {prescription.strength} • {prescription.frequency}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className={getStatusColor(prescription.status)}>
                            {prescription.status}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDateTime(prescription.prescribedDate)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="prescriptions" className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Pill className="w-5 h-5 text-cb-600" />
                    Prescription Management
                  </CardTitle>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search prescriptions..."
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
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <AnimatePresence>
                    {filteredPrescriptions.map((prescription, index) => (
                      <motion.div
                        key={prescription.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="text-center min-w-[80px]">
                              <div className="font-medium">{prescription.id}</div>
                              <div className="text-xs text-muted-foreground">
                                {formatDateTime(prescription.prescribedDate)}
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <p className="font-medium text-lg">{prescription.medication}</p>
                                <Badge variant="outline" className={getStatusColor(prescription.status)}>
                                  {prescription.status}
                                </Badge>
                              </div>
                              <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                                <div>
                                  <p><strong>Patient:</strong> {prescription.patientName}</p>
                                  <p><strong>Prescriber:</strong> {prescription.prescribedBy}</p>
                                </div>
                                <div>
                                  <p><strong>Dosage:</strong> {prescription.dosage} {prescription.frequency}</p>
                                  <p><strong>Quantity:</strong> {prescription.quantity} • Refills: {prescription.refills}</p>
                                </div>
                              </div>
                              {prescription.patientInstructions && (
                                <p className="text-sm mt-2 text-muted-foreground">
                                  <strong>Instructions:</strong> {prescription.patientInstructions}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <div className="flex gap-1">
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <FileText className="w-4 h-4" />
                              </Button>
                            </div>
                            {prescription.status === 'active' && (
                              <Button size="sm">
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Dispense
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

        <TabsContent value="inventory" className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-cb-600" />
                  Inventory Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {inventory.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <p className="font-medium text-lg">{item.name}</p>
                            <Badge variant="outline" className={getStatusColor(item.status)}>
                              {item.status.replace('_', ' ')}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-4 text-sm text-muted-foreground">
                            <div>
                              <p><strong>Strength:</strong> {item.strength}</p>
                              <p><strong>Form:</strong> {item.form}</p>
                              <p><strong>NDC:</strong> {item.ndc}</p>
                            </div>
                            <div>
                              <p><strong>Quantity:</strong> {item.quantityOnHand}</p>
                              <p><strong>Reorder Level:</strong> {item.reorderLevel}</p>
                              <p><strong>Location:</strong> {item.location}</p>
                            </div>
                            <div>
                              <p><strong>Lot:</strong> {item.lotNumber}</p>
                              <p><strong>Expires:</strong> {new Date(item.expirationDate).toLocaleDateString()}</p>
                              <p><strong>Unit Cost:</strong> ${item.unitCost.toFixed(2)}</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          {item.status === 'low_stock' && (
                            <Button size="sm" variant="outline">
                              <Package className="w-4 h-4 mr-2" />
                              Reorder
                            </Button>
                          )}
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="dispensing" className="space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-cb-600" />
                  Dispensing Workflow
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Dispensing Interface</h3>
                  <p>Prescription dispensing and verification workflow coming soon...</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}