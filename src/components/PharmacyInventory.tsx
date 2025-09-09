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
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingDown,
  TrendingUp,
  BarChart3,
  Plus,
  Minus,
  Search,
  Filter,
  RefreshCw,
  ArrowLeft,
  Pill,
  Calendar,
  DollarSign,
  FileText,
  Truck,
  Settings,
  Eye,
  Edit
} from "lucide-react";
import { cardVariants } from '../utils/animations';

interface PharmacyInventoryProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

interface InventoryItem {
  id: string;
  ndc_number: string;
  medication_name: string;
  brand_name?: string;
  generic_name: string;
  strength: string;
  dosage_form: string;
  manufacturer: string;
  lot_number: string;
  expiration_date: string;
  quantity_on_hand: number;
  unit_of_measure: string;
  unit_cost: number;
  total_value: number;
  reorder_level: number;
  max_level: number;
  location: string;
  category: string;
  controlled_substance_schedule?: string;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired' | 'recalled';
  last_updated: string;
  supplier: string;
}

interface InventoryTransaction {
  id: string;
  item_id: string;
  transaction_type: 'receipt' | 'dispensing' | 'adjustment' | 'return' | 'waste';
  quantity_change: number;
  reason: string;
  reference_number?: string;
  performed_by: string;
  timestamp: string;
}

const mockInventoryItems: InventoryItem[] = [
  {
    id: 'INV001',
    ndc_number: '12345-678-90',
    medication_name: 'Amoxicillin 500mg Capsules',
    brand_name: 'Amoxil',
    generic_name: 'Amoxicillin',
    strength: '500mg',
    dosage_form: 'Capsule',
    manufacturer: 'GlaxoSmithKline',
    lot_number: 'LOT123456',
    expiration_date: '2024-12-31',
    quantity_on_hand: 150,
    unit_of_measure: 'Capsule',
    unit_cost: 0.25,
    total_value: 37.50,
    reorder_level: 50,
    max_level: 500,
    location: 'Shelf A-1',
    category: 'Antibiotic',
    status: 'in-stock',
    last_updated: '2024-01-15T10:00:00Z',
    supplier: 'McKesson Corporation'
  },
  {
    id: 'INV002',
    ndc_number: '98765-432-10',
    medication_name: 'Metformin 1000mg Tablets',
    generic_name: 'Metformin Hydrochloride',
    strength: '1000mg',
    dosage_form: 'Tablet',
    manufacturer: 'Teva Pharmaceuticals',
    lot_number: 'LOT789012',
    expiration_date: '2024-08-15',
    quantity_on_hand: 25,
    unit_of_measure: 'Tablet',
    unit_cost: 0.15,
    total_value: 3.75,
    reorder_level: 100,
    max_level: 1000,
    location: 'Shelf B-3',
    category: 'Antidiabetic',
    status: 'low-stock',
    last_updated: '2024-01-14T15:30:00Z',
    supplier: 'Cardinal Health'
  },
  {
    id: 'INV003',
    ndc_number: '11111-222-33',
    medication_name: 'Morphine Sulfate 10mg Tablets',
    generic_name: 'Morphine Sulfate',
    strength: '10mg',
    dosage_form: 'Tablet',
    manufacturer: 'Purdue Pharma',
    lot_number: 'LOT345678',
    expiration_date: '2024-06-30',
    quantity_on_hand: 0,
    unit_of_measure: 'Tablet',
    unit_cost: 2.50,
    total_value: 0,
    reorder_level: 20,
    max_level: 100,
    location: 'Controlled Substances Safe',
    category: 'Controlled Substance',
    controlled_substance_schedule: 'II',
    status: 'out-of-stock',
    last_updated: '2024-01-13T09:15:00Z',
    supplier: 'AmerisourceBergen'
  },
  {
    id: 'INV004',
    ndc_number: '55555-666-77',
    medication_name: 'Acetaminophen 325mg Tablets',
    generic_name: 'Acetaminophen',
    strength: '325mg',
    dosage_form: 'Tablet',
    manufacturer: 'Johnson & Johnson',
    lot_number: 'LOT901234',
    expiration_date: '2024-01-20',
    quantity_on_hand: 200,
    unit_of_measure: 'Tablet',
    unit_cost: 0.05,
    total_value: 10.00,
    reorder_level: 100,
    max_level: 2000,
    location: 'Shelf C-2',
    category: 'Analgesic',
    status: 'expired',
    last_updated: '2024-01-10T12:00:00Z',
    supplier: 'McKesson Corporation'
  }
];

const mockTransactions: InventoryTransaction[] = [
  {
    id: 'TXN001',
    item_id: 'INV001',
    transaction_type: 'dispensing',
    quantity_change: -30,
    reason: 'Prescription filling',
    reference_number: 'RX123456',
    performed_by: 'PharmTech001',
    timestamp: '2024-01-15T14:30:00Z'
  },
  {
    id: 'TXN002',
    item_id: 'INV002',
    transaction_type: 'dispensing',
    quantity_change: -75,
    reason: 'Prescription filling',
    reference_number: 'RX123457',
    performed_by: 'PharmTech002',
    timestamp: '2024-01-14T11:45:00Z'
  },
  {
    id: 'TXN003',
    item_id: 'INV003',
    transaction_type: 'dispensing',
    quantity_change: -5,
    reason: 'Emergency order',
    reference_number: 'RX123458',
    performed_by: 'Pharmacist001',
    timestamp: '2024-01-13T16:20:00Z'
  }
];

export function PharmacyInventory({ user, patients, onNavigate, onBack, systemStatus }: PharmacyInventoryProps) {
  const [selectedTab, setSelectedTab] = useState('inventory');
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(mockInventoryItems);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>(mockTransactions);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showItemDetails, setShowItemDetails] = useState(false);
  const [showAdjustment, setShowAdjustment] = useState(false);
  const [showReorder, setShowReorder] = useState(false);
  const [loading, setLoading] = useState(false);

  const [adjustmentForm, setAdjustmentForm] = useState({
    quantity_change: '',
    reason: '',
    transaction_type: 'adjustment' as const
  });

  const [reorderForm, setReorderForm] = useState({
    quantity: '',
    supplier: '',
    notes: ''
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in-stock': return 'status-completed';
      case 'low-stock': return 'status-urgent';
      case 'out-of-stock': return 'status-critical';
      case 'expired': return 'bg-red-50 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800';
      case 'recalled': return 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800';
      default: return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'in-stock': return <CheckCircle className="w-4 h-4" />;
      case 'low-stock': return <AlertTriangle className="w-4 h-4" />;
      case 'out-of-stock': return <AlertTriangle className="w-4 h-4" />;
      case 'expired': return <Clock className="w-4 h-4" />;
      case 'recalled': return <AlertTriangle className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const handleAdjustInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setLoading(true);
    
    const quantityChange = parseInt(adjustmentForm.quantity_change);
    const newQuantity = Math.max(0, selectedItem.quantity_on_hand + quantityChange);
    
    // Determine new status
    let newStatus: InventoryItem['status'] = 'in-stock';
    if (newQuantity === 0) {
      newStatus = 'out-of-stock';
    } else if (newQuantity <= selectedItem.reorder_level) {
      newStatus = 'low-stock';
    }

    // Check if expired
    if (new Date(selectedItem.expiration_date) < new Date()) {
      newStatus = 'expired';
    }

    // Update inventory item
    setInventoryItems(prev =>
      prev.map(item =>
        item.id === selectedItem.id
          ? {
              ...item,
              quantity_on_hand: newQuantity,
              total_value: newQuantity * item.unit_cost,
              status: newStatus,
              last_updated: new Date().toISOString()
            }
          : item
      )
    );

    // Add transaction record
    const newTransaction: InventoryTransaction = {
      id: `TXN${Date.now()}`,
      item_id: selectedItem.id,
      transaction_type: adjustmentForm.transaction_type,
      quantity_change: quantityChange,
      reason: adjustmentForm.reason,
      performed_by: user.id,
      timestamp: new Date().toISOString()
    };

    setTransactions(prev => [newTransaction, ...prev]);

    setAdjustmentForm({
      quantity_change: '',
      reason: '',
      transaction_type: 'adjustment'
    });
    setShowAdjustment(false);
    setSelectedItem(null);
    setLoading(false);

    toast.success('Inventory adjusted successfully');
  };

  const handleReorderItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setLoading(true);

    // In a real system, this would create a purchase order
    toast.success(`Reorder request created for ${selectedItem.medication_name}`);

    setReorderForm({
      quantity: '',
      supplier: '',
      notes: ''
    });
    setShowReorder(false);
    setSelectedItem(null);
    setLoading(false);
  };

  const filteredItems = inventoryItems.filter(item => {
    const matchesSearch = item.medication_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.generic_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.ndc_number.includes(searchQuery);
    const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const categories = [...new Set(inventoryItems.map(item => item.category))];
  
  const inStockItems = inventoryItems.filter(item => item.status === 'in-stock').length;
  const lowStockItems = inventoryItems.filter(item => item.status === 'low-stock').length;
  const outOfStockItems = inventoryItems.filter(item => item.status === 'out-of-stock').length;
  const expiredItems = inventoryItems.filter(item => item.status === 'expired').length;
  const totalValue = inventoryItems.reduce((sum, item) => sum + item.total_value, 0);

  const statCards = [
    { title: "Total Items", value: inventoryItems.length, icon: Package, color: "blue" },
    { title: "Low Stock", value: lowStockItems, icon: AlertTriangle, color: "orange" },
    { title: "Out of Stock", value: outOfStockItems, icon: AlertTriangle, color: "red" },
    { title: "Total Value", value: `$${totalValue.toFixed(2)}`, icon: DollarSign, color: "green" }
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
                  <Package className="w-7 h-7 text-primary" />
                  <span>Pharmacy Inventory</span>
                </h1>
                <p className="text-muted-foreground mt-1">
                  Manage medication inventory, stock levels, and reordering
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => toast.success('Generating inventory report...')}>
                <FileText className="w-4 h-4 mr-2" />
                Generate Report
              </Button>
              <Button variant="outline" onClick={() => toast.success('Refreshing inventory...')}>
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

        {/* Alerts for critical items */}
        {(lowStockItems > 0 || outOfStockItems > 0 || expiredItems > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {lowStockItems > 0 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  {lowStockItems} items are running low on stock
                </AlertDescription>
              </Alert>
            )}
            {outOfStockItems > 0 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  {outOfStockItems} items are out of stock
                </AlertDescription>
              </Alert>
            )}
            {expiredItems > 0 && (
              <Alert>
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  {expiredItems} items have expired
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
              placeholder="Search medications..."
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
              <SelectItem value="in-stock">In Stock</SelectItem>
              <SelectItem value="low-stock">Low Stock</SelectItem>
              <SelectItem value="out-of-stock">Out of Stock</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="inventory">Inventory Items</TabsTrigger>
            <TabsTrigger value="transactions">Transaction History</TabsTrigger>
            <TabsTrigger value="reports">Reports & Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  Inventory Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Medication</TableHead>
                      <TableHead>NDC Number</TableHead>
                      <TableHead>Strength</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Expiration</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(item.status)}
                            <Badge variant="outline" className={getStatusColor(item.status)}>
                              {item.status}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.medication_name}</p>
                            <p className="text-sm text-muted-foreground">{item.generic_name}</p>
                            <p className="text-sm text-muted-foreground">{item.category}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-mono text-sm">{item.ndc_number}</p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{item.strength}</p>
                          <p className="text-sm text-muted-foreground">{item.dosage_form}</p>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.quantity_on_hand} {item.unit_of_measure}</p>
                            <p className="text-sm text-muted-foreground">
                              Reorder at: {item.reorder_level}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{item.location}</p>
                        </TableCell>
                        <TableCell>
                          <p className={`text-sm ${new Date(item.expiration_date) < new Date() ? 'text-red-600 font-medium' : ''}`}>
                            {new Date(item.expiration_date).toLocaleDateString()}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">${item.total_value.toFixed(2)}</p>
                          <p className="text-sm text-muted-foreground">
                            ${item.unit_cost.toFixed(2)} each
                          </p>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedItem(item);
                                setShowItemDetails(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedItem(item);
                                setShowAdjustment(true);
                              }}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            {(item.status === 'low-stock' || item.status === 'out-of-stock') && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedItem(item);
                                  setShowReorder(true);
                                }}
                              >
                                <Truck className="w-4 h-4" />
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

          <TabsContent value="transactions" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date/Time</TableHead>
                      <TableHead>Medication</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Quantity Change</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Performed By</TableHead>
                      <TableHead>Reference</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction) => {
                      const item = inventoryItems.find(i => i.id === transaction.item_id);
                      return (
                        <TableRow key={transaction.id}>
                          <TableCell>
                            <p className="text-sm">
                              {new Date(transaction.timestamp).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(transaction.timestamp).toLocaleTimeString()}
                            </p>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium">{item?.medication_name}</p>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {transaction.transaction_type}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <p className={`font-medium ${transaction.quantity_change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {transaction.quantity_change > 0 ? '+' : ''}{transaction.quantity_change}
                            </p>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">{transaction.reason}</p>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">{transaction.performed_by}</p>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">{transaction.reference_number || '-'}</p>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle>Inventory Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Items</span>
                    <span className="font-bold">{inventoryItems.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>In Stock</span>
                    <span className="font-bold text-green-600">{inStockItems}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Low Stock</span>
                    <span className="font-bold text-orange-600">{lowStockItems}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Out of Stock</span>
                    <span className="font-bold text-red-600">{outOfStockItems}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Expired</span>
                    <span className="font-bold text-red-600">{expiredItems}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span>Total Inventory Value</span>
                    <span className="font-bold text-xl">${totalValue.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle>Category Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {categories.map((category) => {
                    const categoryItems = inventoryItems.filter(item => item.category === category);
                    const categoryValue = categoryItems.reduce((sum, item) => sum + item.total_value, 0);
                    return (
                      <div key={category} className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">{category}</p>
                          <p className="text-sm text-muted-foreground">{categoryItems.length} items</p>
                        </div>
                        <p className="font-bold">${categoryValue.toFixed(2)}</p>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Item Details Dialog */}
      <Dialog open={showItemDetails} onOpenChange={setShowItemDetails}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Item Details - {selectedItem?.medication_name}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Medication Name</Label>
                  <p className="font-medium">{selectedItem.medication_name}</p>
                </div>
                <div>
                  <Label>Generic Name</Label>
                  <p className="font-medium">{selectedItem.generic_name}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>NDC Number</Label>
                  <p className="font-mono">{selectedItem.ndc_number}</p>
                </div>
                <div>
                  <Label>Strength</Label>
                  <p className="font-medium">{selectedItem.strength}</p>
                </div>
                <div>
                  <Label>Dosage Form</Label>
                  <p className="font-medium">{selectedItem.dosage_form}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Manufacturer</Label>
                  <p className="font-medium">{selectedItem.manufacturer}</p>
                </div>
                <div>
                  <Label>Supplier</Label>
                  <p className="font-medium">{selectedItem.supplier}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Lot Number</Label>
                  <p className="font-medium">{selectedItem.lot_number}</p>
                </div>
                <div>
                  <Label>Expiration Date</Label>
                  <p className="font-medium">{new Date(selectedItem.expiration_date).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label>Location</Label>
                  <p className="font-medium">{selectedItem.location}</p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label>Current Stock</Label>
                  <p className="font-medium">{selectedItem.quantity_on_hand} {selectedItem.unit_of_measure}</p>
                </div>
                <div>
                  <Label>Reorder Level</Label>
                  <p className="font-medium">{selectedItem.reorder_level}</p>
                </div>
                <div>
                  <Label>Unit Cost</Label>
                  <p className="font-medium">${selectedItem.unit_cost.toFixed(2)}</p>
                </div>
                <div>
                  <Label>Total Value</Label>
                  <p className="font-medium">${selectedItem.total_value.toFixed(2)}</p>
                </div>
              </div>

              {selectedItem.controlled_substance_schedule && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Controlled Substance Schedule {selectedItem.controlled_substance_schedule}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowItemDetails(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setShowItemDetails(false);
              setShowAdjustment(true);
            }}>
              Adjust Inventory
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Adjustment Dialog */}
      <Dialog open={showAdjustment} onOpenChange={setShowAdjustment}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adjust Inventory - {selectedItem?.medication_name}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <form onSubmit={handleAdjustInventory} className="space-y-4">
              <div>
                <Label>Current Quantity</Label>
                <p className="text-sm text-muted-foreground">
                  {selectedItem.quantity_on_hand} {selectedItem.unit_of_measure}
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="transaction_type">Transaction Type</Label>
                <Select
                  value={adjustmentForm.transaction_type}
                  onValueChange={(value) => setAdjustmentForm(prev => ({ ...prev, transaction_type: value as any }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="adjustment">Adjustment</SelectItem>
                    <SelectItem value="receipt">Receipt</SelectItem>
                    <SelectItem value="return">Return</SelectItem>
                    <SelectItem value="waste">Waste</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity_change">Quantity Change</Label>
                <Input
                  id="quantity_change"
                  type="number"
                  placeholder="Enter positive or negative number"
                  value={adjustmentForm.quantity_change}
                  onChange={(e) => setAdjustmentForm(prev => ({ ...prev, quantity_change: e.target.value }))}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Use positive numbers to add stock, negative to remove
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea
                  id="reason"
                  placeholder="Explain the reason for this adjustment"
                  value={adjustmentForm.reason}
                  onChange={(e) => setAdjustmentForm(prev => ({ ...prev, reason: e.target.value }))}
                  required
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowAdjustment(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Adjusting...' : 'Adjust Inventory'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Reorder Dialog */}
      <Dialog open={showReorder} onOpenChange={setShowReorder}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reorder Item - {selectedItem?.medication_name}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <form onSubmit={handleReorderItem} className="space-y-4">
              <div>
                <Label>Current Stock Level</Label>
                <p className="text-sm text-muted-foreground">
                  {selectedItem.quantity_on_hand} {selectedItem.unit_of_measure} 
                  (Reorder at {selectedItem.reorder_level})
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="quantity">Order Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="Enter quantity to order"
                  value={reorderForm.quantity}
                  onChange={(e) => setReorderForm(prev => ({ ...prev, quantity: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="supplier">Preferred Supplier</Label>
                <Input
                  id="supplier"
                  placeholder="Enter supplier name"
                  value={reorderForm.supplier}
                  onChange={(e) => setReorderForm(prev => ({ ...prev, supplier: e.target.value }))}
                  defaultValue={selectedItem.supplier}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Order Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional notes for the order"
                  value={reorderForm.notes}
                  onChange={(e) => setReorderForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowReorder(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Creating Order...' : 'Create Reorder'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}