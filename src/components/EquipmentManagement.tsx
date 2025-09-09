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
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings,
  Wrench,
  Calendar,
  FileText,
  Search,
  Filter,
  RefreshCw,
  ArrowLeft,
  Thermometer,
  Gauge,
  Zap,
  Shield,
  Tool,
  Eye,
  Edit,
  Plus
} from "lucide-react";
import { cardVariants } from '../utils/animations';

interface EquipmentManagementProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

interface Equipment {
  id: string;
  name: string;
  model: string;
  manufacturer: string;
  serial_number: string;
  asset_tag: string;
  location: string;
  department: string;
  category: string;
  status: 'operational' | 'maintenance' | 'out-of-order' | 'calibration' | 'retired';
  acquisition_date: string;
  warranty_expiration: string;
  last_maintenance: string;
  next_maintenance: string;
  last_calibration: string;
  next_calibration: string;
  maintenance_interval: number; // days
  calibration_interval: number; // days
  responsible_technician: string;
  cost_center: string;
  purchase_price: number;
  current_value: number;
  maintenance_notes: string;
}

interface MaintenanceRecord {
  id: string;
  equipment_id: string;
  maintenance_type: 'preventive' | 'corrective' | 'calibration' | 'inspection';
  performed_date: string;
  performed_by: string;
  description: string;
  parts_used: string[];
  cost: number;
  next_due_date: string;
  status: 'completed' | 'pending' | 'in-progress';
  notes: string;
}

const mockEquipment: Equipment[] = [
  {
    id: 'EQ001',
    name: 'ChemMax 3000 Analyzer',
    model: 'CM3000',
    manufacturer: 'LabTech Industries',
    serial_number: 'CM3000-2023-001',
    asset_tag: 'LAB-001',
    location: 'Chemistry Lab - Station 1',
    department: 'Laboratory',
    category: 'Analyzer',
    status: 'operational',
    acquisition_date: '2023-01-15',
    warranty_expiration: '2026-01-15',
    last_maintenance: '2024-01-01',
    next_maintenance: '2024-04-01',
    last_calibration: '2024-01-10',
    next_calibration: '2024-04-10',
    maintenance_interval: 90,
    calibration_interval: 90,
    responsible_technician: 'Tech001',
    cost_center: 'LAB-CHEM',
    purchase_price: 85000,
    current_value: 65000,
    maintenance_notes: 'Regular quarterly maintenance required'
  },
  {
    id: 'EQ002',
    name: 'HemoCount Pro',
    model: 'HCP-500',
    manufacturer: 'Hematology Systems',
    serial_number: 'HCP500-2022-089',
    asset_tag: 'LAB-002',
    location: 'Hematology Lab - Station A',
    department: 'Laboratory',
    category: 'Hematology Analyzer',
    status: 'maintenance',
    acquisition_date: '2022-06-20',
    warranty_expiration: '2025-06-20',
    last_maintenance: '2024-01-15',
    next_maintenance: '2024-01-20',
    last_calibration: '2024-01-05',
    next_calibration: '2024-04-05',
    maintenance_interval: 30,
    calibration_interval: 90,
    responsible_technician: 'Tech002',
    cost_center: 'LAB-HEME',
    purchase_price: 95000,
    current_value: 75000,
    maintenance_notes: 'Currently undergoing preventive maintenance'
  },
  {
    id: 'EQ003',
    name: 'Centrifuge Model X',
    model: 'CX-2000',
    manufacturer: 'SpinTech',
    serial_number: 'CX2000-2021-156',
    asset_tag: 'LAB-003',
    location: 'General Lab - Center Bench',
    department: 'Laboratory',
    category: 'Centrifuge',
    status: 'out-of-order',
    acquisition_date: '2021-03-10',
    warranty_expiration: '2024-03-10',
    last_maintenance: '2023-12-15',
    next_maintenance: '2024-03-15',
    last_calibration: '2023-12-15',
    next_calibration: '2024-06-15',
    maintenance_interval: 90,
    calibration_interval: 180,
    responsible_technician: 'Tech001',
    cost_center: 'LAB-GEN',
    purchase_price: 15000,
    current_value: 8000,
    maintenance_notes: 'Motor failure - awaiting parts'
  }
];

const mockMaintenanceRecords: MaintenanceRecord[] = [
  {
    id: 'MR001',
    equipment_id: 'EQ001',
    maintenance_type: 'preventive',
    performed_date: '2024-01-01T10:00:00Z',
    performed_by: 'Tech001',
    description: 'Quarterly preventive maintenance',
    parts_used: ['Filter Kit', 'Cleaning Solution'],
    cost: 250,
    next_due_date: '2024-04-01',
    status: 'completed',
    notes: 'All systems functioning normally'
  },
  {
    id: 'MR002',
    equipment_id: 'EQ002',
    maintenance_type: 'preventive',
    performed_date: '2024-01-15T14:30:00Z',
    performed_by: 'Tech002',
    description: 'Monthly preventive maintenance',
    parts_used: ['Reagent Pack', 'Waste Container'],
    cost: 180,
    next_due_date: '2024-01-20',
    status: 'in-progress',
    notes: 'Cleaning and calibration in progress'
  }
];

export function EquipmentManagement({ user, patients, onNavigate, onBack, systemStatus }: EquipmentManagementProps) {
  const [selectedTab, setSelectedTab] = useState('equipment');
  const [equipment, setEquipment] = useState<Equipment[]>(mockEquipment);
  const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>(mockMaintenanceRecords);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [showEquipmentDetails, setShowEquipmentDetails] = useState(false);
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [maintenanceForm, setMaintenanceForm] = useState({
    maintenance_type: 'preventive' as const,
    description: '',
    parts_used: '',
    cost: '',
    notes: ''
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'status-completed';
      case 'maintenance': return 'status-urgent';
      case 'calibration': return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'out-of-order': return 'status-critical';
      case 'retired': return 'bg-gray-50 text-gray-800 border-gray-200';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational': return <CheckCircle className="w-4 h-4" />;
      case 'maintenance': return <Wrench className="w-4 h-4" />;
      case 'calibration': return <Gauge className="w-4 h-4" />;
      case 'out-of-order': return <AlertTriangle className="w-4 h-4" />;
      case 'retired': return <Clock className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const handleScheduleMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEquipment) return;

    setLoading(true);

    const newRecord: MaintenanceRecord = {
      id: `MR${Date.now()}`,
      equipment_id: selectedEquipment.id,
      maintenance_type: maintenanceForm.maintenance_type,
      performed_date: new Date().toISOString(),
      performed_by: user.id,
      description: maintenanceForm.description,
      parts_used: maintenanceForm.parts_used.split(',').map(p => p.trim()).filter(p => p),
      cost: parseFloat(maintenanceForm.cost) || 0,
      next_due_date: new Date(Date.now() + selectedEquipment.maintenance_interval * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'completed',
      notes: maintenanceForm.notes
    };

    setMaintenanceRecords(prev => [newRecord, ...prev]);

    // Update equipment status and dates
    setEquipment(prev =>
      prev.map(eq =>
        eq.id === selectedEquipment.id
          ? {
              ...eq,
              last_maintenance: new Date().toISOString().split('T')[0],
              next_maintenance: newRecord.next_due_date,
              status: maintenanceForm.maintenance_type === 'corrective' ? 'operational' : eq.status
            }
          : eq
      )
    );

    setMaintenanceForm({
      maintenance_type: 'preventive',
      description: '',
      parts_used: '',
      cost: '',
      notes: ''
    });
    setShowMaintenanceForm(false);
    setSelectedEquipment(null);
    setLoading(false);

    toast.success('Maintenance record created successfully');
  };

  const filteredEquipment = equipment.filter(eq => {
    const matchesSearch = eq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         eq.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         eq.serial_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         eq.asset_tag.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || eq.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || eq.category === filterCategory;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const categories = [...new Set(equipment.map(eq => eq.category))];
  
  const operationalEquipment = equipment.filter(eq => eq.status === 'operational').length;
  const maintenanceNeeded = equipment.filter(eq => eq.status === 'maintenance' || eq.status === 'out-of-order').length;
  const overdueCalibration = equipment.filter(eq => new Date(eq.next_calibration) < new Date()).length;
  const totalValue = equipment.reduce((sum, eq) => sum + eq.current_value, 0);

  const statCards = [
    { title: "Operational Equipment", value: operationalEquipment, icon: CheckCircle, color: "green" },
    { title: "Maintenance Needed", value: maintenanceNeeded, icon: Wrench, color: "orange" },
    { title: "Overdue Calibration", value: overdueCalibration, icon: AlertTriangle, color: "red" },
    { title: "Total Asset Value", value: `$${totalValue.toLocaleString()}`, icon: Activity, color: "blue" }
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
                  <Activity className="w-7 h-7 text-primary" />
                  <span>Equipment Management</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Monitor and maintain laboratory equipment
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => toast.success('Generating equipment report...')}>
                <FileText className="w-4 h-4 mr-2" />
                Generate Report
              </Button>
              <Button variant="outline" onClick={() => toast.success('Refreshing equipment status...')}>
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
        {(maintenanceNeeded > 0 || overdueCalibration > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {maintenanceNeeded > 0 && (
              <Alert>
                <Wrench className="h-4 w-4" />
                <AlertDescription>
                  {maintenanceNeeded} equipment items require maintenance or repair
                </AlertDescription>
              </Alert>
            )}
            {overdueCalibration > 0 && (
              <Alert>
                <Gauge className="h-4 w-4" />
                <AlertDescription>
                  {overdueCalibration} equipment items have overdue calibrations
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search equipment..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="operational">Operational</SelectItem>
              <SelectItem value="maintenance">Maintenance</SelectItem>
              <SelectItem value="out-of-order">Out of Order</SelectItem>
              <SelectItem value="calibration">Calibration</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="equipment">Equipment Inventory</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance Records</TabsTrigger>
            <TabsTrigger value="schedule">Maintenance Schedule</TabsTrigger>
          </TabsList>

          <TabsContent value="equipment" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  Equipment Inventory
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Equipment</TableHead>
                      <TableHead>Asset Tag</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Last Maintenance</TableHead>
                      <TableHead>Next Due</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredEquipment.map((eq) => (
                      <TableRow key={eq.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(eq.status)}
                            <Badge variant="outline" className={getStatusColor(eq.status)}>
                              {eq.status}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{eq.name}</p>
                            <p className="text-sm text-muted-foreground">{eq.model}</p>
                            <p className="text-sm text-muted-foreground">{eq.category}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-mono">{eq.asset_tag}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{eq.location}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">
                            {new Date(eq.last_maintenance).toLocaleDateString()}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className={`text-sm ${new Date(eq.next_maintenance) < new Date() ? 'text-red-600 font-medium' : ''}`}>
                            {new Date(eq.next_maintenance).toLocaleDateString()}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">${eq.current_value.toLocaleString()}</p>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedEquipment(eq);
                                setShowEquipmentDetails(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedEquipment(eq);
                                setShowMaintenanceForm(true);
                              }}
                            >
                              <Wrench className="w-4 h-4" />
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

          <TabsContent value="maintenance" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>Maintenance Records</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Equipment</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Performed By</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Next Due</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {maintenanceRecords.map((record) => {
                      const eq = equipment.find(e => e.id === record.equipment_id);
                      return (
                        <TableRow key={record.id}>
                          <TableCell>
                            <p className="text-sm">
                              {new Date(record.performed_date).toLocaleDateString()}
                            </p>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium">{eq?.name}</p>
                            <p className="text-sm text-muted-foreground">{eq?.asset_tag}</p>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {record.maintenance_type}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">{record.performed_by}</p>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium">${record.cost.toFixed(2)}</p>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getStatusColor(record.status)}>
                              {record.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">
                              {new Date(record.next_due_date).toLocaleDateString()}
                            </p>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle>Upcoming Maintenance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {equipment.filter(eq => {
                      const daysUntilMaintenance = Math.ceil((new Date(eq.next_maintenance).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                      return daysUntilMaintenance <= 30 && daysUntilMaintenance >= 0;
                    }).map((eq) => {
                      const daysUntil = Math.ceil((new Date(eq.next_maintenance).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                      return (
                        <div key={eq.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{eq.name}</p>
                            <p className="text-sm text-muted-foreground">{eq.asset_tag} • {eq.location}</p>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className={daysUntil <= 7 ? 'status-urgent' : 'status-routine'}>
                              {daysUntil} days
                            </Badge>
                            <p className="text-sm text-muted-foreground">
                              {new Date(eq.next_maintenance).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle>Overdue Calibrations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {equipment.filter(eq => new Date(eq.next_calibration) < new Date()).map((eq) => {
                      const daysOverdue = Math.ceil((new Date().getTime() - new Date(eq.next_calibration).getTime()) / (1000 * 60 * 60 * 24));
                      return (
                        <div key={eq.id} className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                          <div>
                            <p className="font-medium text-red-800">{eq.name}</p>
                            <p className="text-sm text-red-600">{eq.asset_tag} • {eq.location}</p>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="status-critical">
                              {daysOverdue} days overdue
                            </Badge>
                            <p className="text-sm text-red-600">
                              Due: {new Date(eq.next_calibration).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Equipment Details Dialog */}
      <Dialog open={showEquipmentDetails} onOpenChange={setShowEquipmentDetails}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Equipment Details - {selectedEquipment?.name}</DialogTitle>
          </DialogHeader>
          {selectedEquipment && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Equipment Name</Label>
                  <p className="font-medium">{selectedEquipment.name}</p>
                </div>
                <div>
                  <Label>Asset Tag</Label>
                  <p className="font-medium">{selectedEquipment.asset_tag}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Model</Label>
                  <p className="font-medium">{selectedEquipment.model}</p>
                </div>
                <div>
                  <Label>Manufacturer</Label>
                  <p className="font-medium">{selectedEquipment.manufacturer}</p>
                </div>
                <div>
                  <Label>Serial Number</Label>
                  <p className="font-mono">{selectedEquipment.serial_number}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Location</Label>
                  <p className="font-medium">{selectedEquipment.location}</p>
                </div>
                <div>
                  <Label>Department</Label>
                  <p className="font-medium">{selectedEquipment.department}</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Purchase Price</Label>
                  <p className="font-medium">${selectedEquipment.purchase_price.toLocaleString()}</p>
                </div>
                <div>
                  <Label>Current Value</Label>
                  <p className="font-medium">${selectedEquipment.current_value.toLocaleString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Last Maintenance</Label>
                  <p className="font-medium">{new Date(selectedEquipment.last_maintenance).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label>Next Maintenance</Label>
                  <p className="font-medium">{new Date(selectedEquipment.next_maintenance).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Last Calibration</Label>
                  <p className="font-medium">{new Date(selectedEquipment.last_calibration).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label>Next Calibration</Label>
                  <p className="font-medium">{new Date(selectedEquipment.next_calibration).toLocaleDateString()}</p>
                </div>
              </div>

              {selectedEquipment.maintenance_notes && (
                <div>
                  <Label>Maintenance Notes</Label>
                  <p className="mt-1 p-3 bg-muted/50 rounded-lg">{selectedEquipment.maintenance_notes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEquipmentDetails(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setShowEquipmentDetails(false);
              setShowMaintenanceForm(true);
            }}>
              Schedule Maintenance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Maintenance Form Dialog */}
      <Dialog open={showMaintenanceForm} onOpenChange={setShowMaintenanceForm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Record Maintenance - {selectedEquipment?.name}</DialogTitle>
          </DialogHeader>
          {selectedEquipment && (
            <form onSubmit={handleScheduleMaintenance} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="maintenance_type">Maintenance Type</Label>
                <Select
                  value={maintenanceForm.maintenance_type}
                  onValueChange={(value) => setMaintenanceForm(prev => ({ ...prev, maintenance_type: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="preventive">Preventive</SelectItem>
                    <SelectItem value="corrective">Corrective</SelectItem>
                    <SelectItem value="calibration">Calibration</SelectItem>
                    <SelectItem value="inspection">Inspection</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Brief description of maintenance performed"
                  value={maintenanceForm.description}
                  onChange={(e) => setMaintenanceForm(prev => ({ ...prev, description: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="parts_used">Parts Used (comma separated)</Label>
                <Input
                  id="parts_used"
                  placeholder="Part 1, Part 2, Part 3"
                  value={maintenanceForm.parts_used}
                  onChange={(e) => setMaintenanceForm(prev => ({ ...prev, parts_used: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cost">Cost</Label>
                <Input
                  id="cost"
                  type="number"
                  step="0.01"
                  placeholder="Total cost of maintenance"
                  value={maintenanceForm.cost}
                  onChange={(e) => setMaintenanceForm(prev => ({ ...prev, cost: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional notes or observations"
                  value={maintenanceForm.notes}
                  onChange={(e) => setMaintenanceForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowMaintenanceForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Recording...' : 'Record Maintenance'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}