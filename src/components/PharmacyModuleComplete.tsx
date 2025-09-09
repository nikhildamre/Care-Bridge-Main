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
  Pill,
  Calendar as CalendarIcon,
  Package,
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
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Bell,
  X,
  Trash2,
  Edit,
  AlertCircle,
  Calculator,
  PrinterIcon,
  CreditCard,
  Banknote,
  Receipt,
  Save,
  ArrowLeft
} from "lucide-react";
import { format } from "date-fns";

interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  medicines: {
    name: string;
    dosage: string;
    quantity: number;
    frequency: string;
    duration: string;
    price?: number;
  }[];
  status: "pending" | "dispensed" | "partial" | "cancelled";
  createdAt: string;
  dispensedAt?: string;
  totalAmount?: number;
  notes?: string;
}

interface MedicineInventory {
  id: string;
  name: string;
  genericName?: string;
  batchNo: string;
  quantity: number;
  unitPrice: number;
  expiryDate: string;
  supplier: string;
  category: string;
  minStockLevel: number;
  status: "in_stock" | "low_stock" | "out_of_stock" | "expired";
}

interface PharmacyTransaction {
  id: string;
  prescriptionId: string;
  patientId: string;
  patientName: string;
  medicines: {
    name: string;
    quantity: number; 
    unitPrice: number;
    totalPrice: number;
  }[];
  totalAmount: number;
  paymentMethod: string;
  createdAt: string;
  cashier: string;
  discountAmount?: number;
  taxAmount?: number;
  insuranceCoverage?: number;
}

interface PharmacyModuleProps {
  user: any;
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

const SAMPLE_PRESCRIPTIONS: Prescription[] = [
  {
    id: "RX001",
    patientId: "P001",
    patientName: "John Smith",
    doctorId: "D001",
    doctorName: "Dr. Sarah Johnson",
    medicines: [
      {
        name: "Amoxicillin 500mg",
        dosage: "500mg",
        quantity: 21,
        frequency: "3 times daily",
        duration: "7 days",
        price: 0.75
      },
      {
        name: "Paracetamol 500mg",
        dosage: "500mg", 
        quantity: 20,
        frequency: "As needed",
        duration: "PRN",
        price: 0.45
      }
    ],
    status: "pending",
    createdAt: "2024-01-15T09:30:00Z",
    totalAmount: 24.75
  },
  {
    id: "RX002",
    patientId: "P002",
    patientName: "Emily Davis",
    doctorId: "D002",
    doctorName: "Dr. Michael Chen",
    medicines: [
      {
        name: "Metformin 500mg",
        dosage: "500mg",
        quantity: 60,
        frequency: "2 times daily",
        duration: "30 days",
        price: 0.35
      }
    ],
    status: "dispensed",
    createdAt: "2024-01-15T08:15:00Z",
    dispensedAt: "2024-01-15T10:30:00Z",
    totalAmount: 21.00
  },
  {
    id: "RX003",
    patientId: "P003",
    patientName: "Robert Wilson",
    doctorId: "D003",
    doctorName: "Dr. James Rodriguez",
    medicines: [
      {
        name: "Lisinopril 10mg",
        dosage: "10mg",
        quantity: 30,
        frequency: "Once daily",
        duration: "30 days",
        price: 0.55
      },
      {
        name: "Aspirin 100mg",
        dosage: "100mg",
        quantity: 30,
        frequency: "Once daily",
        duration: "30 days",
        price: 0.25
      }
    ],
    status: "partial",
    createdAt: "2024-01-15T11:45:00Z",
    totalAmount: 24.00
  }
];

const SAMPLE_INVENTORY: MedicineInventory[] = [
  {
    id: "MED001",
    name: "Amoxicillin 500mg",
    genericName: "Amoxicillin",
    batchNo: "AMX2024001",
    quantity: 150,
    unitPrice: 0.75,
    expiryDate: "2025-12-31",
    supplier: "Pharma Corp Ltd",
    category: "Antibiotics",
    minStockLevel: 50,
    status: "in_stock"
  },
  {
    id: "MED002",
    name: "Paracetamol 500mg",
    genericName: "Acetaminophen",
    batchNo: "PAR2024002",
    quantity: 25,
    unitPrice: 0.45,
    expiryDate: "2024-06-30",
    supplier: "MediSupply Inc",
    category: "Analgesics",
    minStockLevel: 100,
    status: "low_stock"
  },
  {
    id: "MED003",
    name: "Metformin 500mg",
    genericName: "Metformin HCl",
    batchNo: "MET2024003",
    quantity: 0,
    unitPrice: 0.35,
    expiryDate: "2025-08-15",
    supplier: "DiabetesCare Pharma",
    category: "Antidiabetic",
    minStockLevel: 80,
    status: "out_of_stock"
  },
  {
    id: "MED004", 
    name: "Aspirin 100mg",
    genericName: "Acetylsalicylic Acid",
    batchNo: "ASP2023004",
    quantity: 200,
    unitPrice: 0.25,
    expiryDate: "2024-03-15",
    supplier: "CardioMed Solutions",
    category: "Cardiovascular",
    minStockLevel: 60,
    status: "expired"
  },
  {
    id: "MED005",
    name: "Lisinopril 10mg",
    genericName: "Lisinopril",
    batchNo: "LIS2024005",
    quantity: 85,
    unitPrice: 0.55,
    expiryDate: "2025-09-30",
    supplier: "CardioMed Solutions",
    category: "Cardiovascular",
    minStockLevel: 40,
    status: "in_stock"
  }
];

const SAMPLE_TRANSACTIONS: PharmacyTransaction[] = [
  {
    id: "TXN001",
    prescriptionId: "RX002",
    patientId: "P002",
    patientName: "Emily Davis",
    medicines: [
      {
        name: "Metformin 500mg",
        quantity: 60,
        unitPrice: 0.35,
        totalPrice: 21.00
      }
    ],
    totalAmount: 21.00,
    paymentMethod: "Cash",
    createdAt: "2024-01-15T10:30:00Z",
    cashier: "Pharmacist John"
  },
  {
    id: "TXN002",
    prescriptionId: "RX003",
    patientId: "P003",
    patientName: "Robert Wilson",
    medicines: [
      {
        name: "Lisinopril 10mg",
        quantity: 30,
        unitPrice: 0.55,
        totalPrice: 16.50
      }
    ],
    totalAmount: 16.50,
    paymentMethod: "Insurance",
    createdAt: "2024-01-15T11:45:00Z",
    cashier: "Pharmacist Jane",
    insuranceCoverage: 12.50
  }
];

const MEDICINE_CATEGORIES = [
  "Antibiotics",
  "Analgesics", 
  "Antidiabetic",
  "Cardiovascular",
  "Respiratory",
  "Gastrointestinal",
  "Neurological",
  "Dermatological",
  "Vitamins & Supplements"
];

export function PharmacyModuleComplete({ user, onNavigate, onBack, systemStatus }: PharmacyModuleProps) {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(SAMPLE_PRESCRIPTIONS);
  const [inventory, setInventory] = useState<MedicineInventory[]>(SAMPLE_INVENTORY);
  const [transactions, setTransactions] = useState<PharmacyTransaction[]>(SAMPLE_TRANSACTIONS);
  const [filteredPrescriptions, setFilteredPrescriptions] = useState<Prescription[]>(SAMPLE_PRESCRIPTIONS);
  const [filteredInventory, setFilteredInventory] = useState<MedicineInventory[]>(SAMPLE_INVENTORY);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [showDispenseDialog, setShowDispenseDialog] = useState(false);
  const [showAddMedicineDialog, setShowAddMedicineDialog] = useState(false);
  const [showBillDialog, setShowBillDialog] = useState(false);
  const [showPrescriptionDialog, setShowPrescriptionDialog] = useState(false);
  const [showUpdateStockDialog, setShowUpdateStockDialog] = useState(false);
  const [dispensingPrescription, setDispensingPrescription] = useState<Prescription | null>(null);
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineInventory | null>(null);
  const [newStockQuantity, setNewStockQuantity] = useState(0);
  
  const [newMedicine, setNewMedicine] = useState({
    name: "",
    genericName: "",
    batchNo: "",
    quantity: 0,
    unitPrice: 0,
    expiryDate: "",
    supplier: "",
    category: "",
    minStockLevel: 0
  });

  const [billData, setBillData] = useState({
    paymentMethod: "Cash",
    discountAmount: 0,
    insuranceCoverage: 0,
    notes: ""
  });

  // Filter prescriptions
  useEffect(() => {
    let filtered = prescriptions;

    if (searchQuery) {
      filtered = filtered.filter(
        prescription =>
          prescription.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          prescription.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          prescription.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          prescription.medicines.some(med => 
            med.name.toLowerCase().includes(searchQuery.toLowerCase())
          )
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(prescription => prescription.status === statusFilter);
    }

    setFilteredPrescriptions(filtered);
  }, [prescriptions, searchQuery, statusFilter]);

  // Filter inventory
  useEffect(() => {
    let filtered = inventory;

    if (searchQuery) {
      filtered = filtered.filter(
        medicine =>
          medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          medicine.genericName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          medicine.batchNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
          medicine.supplier.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter(medicine => medicine.category === categoryFilter);
    }

    if (stockFilter !== "all") {
      filtered = filtered.filter(medicine => medicine.status === stockFilter);
    }

    setFilteredInventory(filtered);
  }, [inventory, searchQuery, categoryFilter, stockFilter]);

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300",
      dispensed: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
      partial: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300",
      cancelled: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getStockBadge = (status: string) => {
    const variants = {
      in_stock: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300",
      low_stock: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300",
      out_of_stock: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300",
      expired: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
    };
    return variants[status as keyof typeof variants] || variants.in_stock;
  };

  const updateInventoryStatus = (medicine: MedicineInventory): MedicineInventory => {
    const now = new Date();
    const expiryDate = new Date(medicine.expiryDate);
    
    if (expiryDate < now) {
      return { ...medicine, status: "expired" };
    } else if (medicine.quantity === 0) {
      return { ...medicine, status: "out_of_stock" };
    } else if (medicine.quantity <= medicine.minStockLevel) {
      return { ...medicine, status: "low_stock" };
    } else {
      return { ...medicine, status: "in_stock" };
    }
  };

  const handleDispensePrescription = () => {
    if (!dispensingPrescription) return;

    // Check stock availability
    const unavailableMedicines = dispensingPrescription.medicines.filter(med => {
      const inventoryItem = inventory.find(inv => inv.name === med.name);
      return !inventoryItem || inventoryItem.quantity < med.quantity;
    });

    if (unavailableMedicines.length > 0) {
      toast.error(`Insufficient stock for: ${unavailableMedicines.map(m => m.name).join(", ")}`);
      return;
    }

    // Update prescription status
    const updatedPrescriptions = prescriptions.map(prescription => {
      if (prescription.id === dispensingPrescription.id) {
        return {
          ...prescription,
          status: "dispensed" as const,
          dispensedAt: new Date().toISOString()
        };
      }
      return prescription;
    });

    // Update inventory quantities
    const updatedInventory = inventory.map(item => {
      const medicineToDispense = dispensingPrescription.medicines.find(med => med.name === item.name);
      if (medicineToDispense) {
        const newQuantity = item.quantity - medicineToDispense.quantity;
        return updateInventoryStatus({
          ...item,
          quantity: Math.max(0, newQuantity)
        });
      }
      return item;
    });

    // Create transaction record
    const newTransaction: PharmacyTransaction = {
      id: `TXN${String(transactions.length + 1).padStart(3, '0')}`,
      prescriptionId: dispensingPrescription.id,
      patientId: dispensingPrescription.patientId,
      patientName: dispensingPrescription.patientName,
      medicines: dispensingPrescription.medicines.map(med => ({
        name: med.name,
        quantity: med.quantity,
        unitPrice: med.price || 0,
        totalPrice: (med.price || 0) * med.quantity
      })),
      totalAmount: dispensingPrescription.totalAmount || 0,
      paymentMethod: billData.paymentMethod,
      createdAt: new Date().toISOString(),
      cashier: user?.name || "Unknown Pharmacist",
      discountAmount: billData.discountAmount,
      insuranceCoverage: billData.insuranceCoverage
    };

    setPrescriptions(updatedPrescriptions);
    setInventory(updatedInventory);
    setTransactions([newTransaction, ...transactions]);
    setDispensingPrescription(null);
    setShowDispenseDialog(false);
    setBillData({ paymentMethod: "Cash", discountAmount: 0, insuranceCoverage: 0, notes: "" });
    toast.success("Prescription dispensed successfully");
  };

  const handleAddMedicine = () => {
    if (!newMedicine.name || !newMedicine.batchNo || newMedicine.quantity <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    const medicine: MedicineInventory = {
      id: `MED${String(inventory.length + 1).padStart(3, '0')}`,
      ...newMedicine,
      status: "in_stock"
    };

    const updatedMedicine = updateInventoryStatus(medicine);
    setInventory([updatedMedicine, ...inventory]);
    setNewMedicine({
      name: "",
      genericName: "",
      batchNo: "",
      quantity: 0,
      unitPrice: 0,
      expiryDate: "",
      supplier: "",
      category: "",
      minStockLevel: 0
    });
    setShowAddMedicineDialog(false);
    toast.success("Medicine added to inventory");
  };

  const handleUpdateStock = () => {
    if (!selectedMedicine || newStockQuantity < 0) {
      toast.error("Please enter a valid quantity");
      return;
    }

    const updatedInventory = inventory.map(item => {
      if (item.id === selectedMedicine.id) {
        return updateInventoryStatus({
          ...item,
          quantity: newStockQuantity
        });
      }
      return item;
    });
    
    setInventory(updatedInventory);
    setSelectedMedicine(null);
    setNewStockQuantity(0);
    setShowUpdateStockDialog(false);
    toast.success("Stock updated successfully");
  };

  const handleRemoveExpired = () => {
    const expiredMedicines = inventory.filter(medicine => medicine.status === "expired");
    if (expiredMedicines.length === 0) {
      toast.info("No expired medicines found");
      return;
    }

    const updatedInventory = inventory.filter(medicine => medicine.status !== "expired");
    setInventory(updatedInventory);
    toast.success(`Removed ${expiredMedicines.length} expired medicine(s)`);
  };

  // Calculate dashboard metrics
  const pendingPrescriptions = prescriptions.filter(p => p.status === "pending").length;
  const outOfStockMedicines = inventory.filter(m => m.status === "out_of_stock").length;
  const dispensedToday = prescriptions.filter(p => 
    p.status === "dispensed" && 
    p.dispensedAt && 
    new Date(p.dispensedAt).toDateString() === new Date().toDateString()
  ).length;
  const totalSales = transactions
    .filter(t => new Date(t.createdAt).toDateString() === new Date().toDateString())
    .reduce((sum, t) => sum + t.totalAmount, 0);
  const lowStockCount = inventory.filter(m => m.status === "low_stock").length;
  const expiredCount = inventory.filter(m => m.status === "expired").length;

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
                <Pill className="h-8 w-8 text-primary" />
                Pharmacy Management
              </h1>
              <p className="text-muted-foreground mt-1">
                Manage prescriptions, inventory, and pharmacy operations
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowAddMedicineDialog(true)}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Medicine
            </Button>
            <Button
              onClick={() => {
                const pendingPrescription = prescriptions.find(p => p.status === "pending");
                if (pendingPrescription) {
                  setDispensingPrescription(pendingPrescription);
                  setShowDispenseDialog(true);
                } else {
                  toast.info("No pending prescriptions to dispense");
                }
              }}
              className="flex items-center gap-2"
            >
              <ShoppingCart className="h-4 w-4" />
              Dispense Medicine
            </Button>
          </div>
        </div>

        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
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
                    <CardTitle className="text-sm font-medium">Pending Prescriptions</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{pendingPrescriptions}</div>
                    <p className="text-xs text-muted-foreground">
                      Awaiting dispensing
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
                    <CardTitle className="text-sm font-medium">Out-of-Stock Medicines</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600">{outOfStockMedicines}</div>
                    <p className="text-xs text-muted-foreground">
                      Need immediate restocking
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
                    <CardTitle className="text-sm font-medium">Dispensed Today</CardTitle>
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">{dispensedToday}</div>
                    <p className="text-xs text-muted-foreground">
                      Orders completed today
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
                    <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">${totalSales.toFixed(2)}</div>
                    <p className="text-xs text-muted-foreground">
                      Total revenue today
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
                  onClick={() => {
                    const pendingPrescription = prescriptions.find(p => p.status === "pending");
                    if (pendingPrescription) {
                      setDispensingPrescription(pendingPrescription);
                      setShowDispenseDialog(true);
                    } else {
                      toast.info("No pending prescriptions to dispense");
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <Pill className="h-4 w-4" />
                  Dispense Medicine
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowAddMedicineDialog(true)}
                  className="flex items-center gap-2"
                >
                  <Package className="h-4 w-4" />
                  Add Stock
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const lowStockMedicine = inventory.find(m => m.status === "low_stock");
                    if (lowStockMedicine) {
                      toast.info(`Low stock alert: ${lowStockMedicine.name} - ${lowStockMedicine.quantity} remaining`);
                    } else {
                      toast.info("No medicines found");
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <Search className="h-4 w-4" />
                  Search Medicine
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const recentTransaction = transactions[0];
                    if (recentTransaction) {
                      setShowBillDialog(true);
                    } else {
                      toast.info("No recent transactions to bill");
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <Calculator className="h-4 w-4" />
                  Generate Bill
                </Button>
              </CardContent>
            </Card>

            {/* Alerts */}
            {(lowStockCount > 0 || expiredCount > 0) && (
              <Card className="medical-card border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-900/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-300">
                    <AlertTriangle className="h-5 w-5" />
                    Inventory Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {lowStockCount > 0 && (
                    <div className="text-sm text-orange-700 dark:text-orange-300">
                      • {lowStockCount} medicine(s) are running low on stock
                    </div>
                  )}
                  {expiredCount > 0 && (
                    <div className="text-sm text-orange-700 dark:text-orange-300 flex items-center justify-between">
                      <span>• {expiredCount} medicine(s) have expired</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleRemoveExpired}
                        className="text-xs"
                      >
                        Remove Expired
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="prescriptions" className="space-y-6">
            {/* Filters */}
            <Card className="medical-card">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search prescriptions..."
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
                      <SelectItem value="dispensed">Dispensed</SelectItem>
                      <SelectItem value="partial">Partial</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Prescriptions Table */}
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Prescriptions ({filteredPrescriptions.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Prescription ID</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Doctor</TableHead>
                        <TableHead>Medicines</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Total Amount</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPrescriptions.map((prescription) => (
                        <TableRow key={prescription.id}>
                          <TableCell className="font-medium">{prescription.id}</TableCell>
                          <TableCell>{prescription.patientName}</TableCell>
                          <TableCell>{prescription.doctorName}</TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              {prescription.medicines.map((medicine, idx) => (
                                <div key={idx} className="text-sm">
                                  <span className="font-medium">{medicine.name}</span>
                                  <span className="text-muted-foreground ml-2">
                                    {medicine.quantity} × {medicine.dosage}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getStatusBadge(prescription.status)}>
                              {prescription.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {format(new Date(prescription.createdAt), "MMM dd, yyyy HH:mm")}
                          </TableCell>
                          <TableCell>
                            ${prescription.totalAmount?.toFixed(2) || "0.00"}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {prescription.status === "pending" ? (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => {
                                      setDispensingPrescription(prescription);
                                      setShowDispenseDialog(true);
                                    }}
                                    className="flex items-center gap-1"
                                  >
                                    <Pill className="h-3 w-3" />
                                    Dispense
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      const updatedPrescriptions = prescriptions.map(p => 
                                        p.id === prescription.id ? { ...p, status: "partial" as const } : p
                                      );
                                      setPrescriptions(updatedPrescriptions);
                                      toast.success("Prescription marked as partial");
                                    }}
                                    className="flex items-center gap-1"
                                  >
                                    <Clock className="h-3 w-3" />
                                    Partial
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      const updatedPrescriptions = prescriptions.map(p => 
                                        p.id === prescription.id ? { ...p, status: "cancelled" as const } : p
                                      );
                                      setPrescriptions(updatedPrescriptions);
                                      toast.success("Prescription cancelled");
                                    }}
                                    className="flex items-center gap-1 text-red-600 hover:text-red-700"
                                  >
                                    <X className="h-3 w-3" />
                                    Cancel
                                  </Button>
                                </>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedPrescription(prescription);
                                    setShowPrescriptionDialog(true);
                                  }}
                                  className="flex items-center gap-1"
                                >
                                  <Eye className="h-3 w-3" />
                                  View
                                </Button>
                              )}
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

          <TabsContent value="inventory" className="space-y-6">
            {/* Filters */}
            <Card className="medical-card">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search inventory..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {MEDICINE_CATEGORIES.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={stockFilter} onValueChange={setStockFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Stock Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Stock</SelectItem>
                      <SelectItem value="in_stock">In Stock</SelectItem>
                      <SelectItem value="low_stock">Low Stock</SelectItem>
                      <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Inventory Table */}
            <Card className="medical-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Medicine Inventory ({filteredInventory.length})</CardTitle>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleRemoveExpired}
                    className="flex items-center gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove Expired
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowAddMedicineDialog(true)}
                    className="flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add Medicine
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicine Name</TableHead>
                        <TableHead>Generic Name</TableHead>
                        <TableHead>Batch No.</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Expiry Date</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInventory.map((medicine) => (
                        <TableRow key={medicine.id}>
                          <TableCell className="font-medium">
                            <div>
                              <div>{medicine.name}</div>
                              <div className="text-sm text-muted-foreground">{medicine.category}</div>
                            </div>
                          </TableCell>
                          <TableCell>{medicine.genericName || "-"}</TableCell>
                          <TableCell>{medicine.batchNo}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <span>{medicine.quantity}</span>
                              {medicine.quantity <= medicine.minStockLevel && (
                                <AlertTriangle className="h-4 w-4 text-orange-500" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell>${medicine.unitPrice.toFixed(2)}</TableCell>
                          <TableCell>
                            <div className={new Date(medicine.expiryDate) < new Date() ? "text-red-600" : ""}>
                              {format(new Date(medicine.expiryDate), "MMM dd, yyyy")}
                            </div>
                          </TableCell>
                          <TableCell>{medicine.supplier}</TableCell>
                          <TableCell>
                            <Badge className={getStockBadge(medicine.status)}>
                              {medicine.status.replace("_", " ")}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedMedicine(medicine);
                                  setNewStockQuantity(medicine.quantity);
                                  setShowUpdateStockDialog(true);
                                }}
                                className="flex items-center gap-1"
                              >
                                <Edit className="h-3 w-3" />
                                Update
                              </Button>
                              {medicine.status === "expired" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    const updatedInventory = inventory.filter(m => m.id !== medicine.id);
                                    setInventory(updatedInventory);
                                    toast.success("Expired medicine removed");
                                  }}
                                  className="flex items-center gap-1 text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  Remove
                                </Button>
                              )}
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

          <TabsContent value="billing" className="space-y-6">
            {/* Billing Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="medical-card">
                <CardHeader>
                  <CardTitle className="text-sm">Today's Transactions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{transactions.filter(t => 
                    new Date(t.createdAt).toDateString() === new Date().toDateString()
                  ).length}</div>
                </CardContent>
              </Card>
              <Card className="medical-card">
                <CardHeader>
                  <CardTitle className="text-sm">Total Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${totalSales.toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card className="medical-card">
                <CardHeader>
                  <CardTitle className="text-sm">Average Transaction</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${transactions.length > 0 ? (totalSales / transactions.length).toFixed(2) : "0.00"}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Transactions Table */}
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Transaction ID</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Prescription ID</TableHead>
                        <TableHead>Total Amount</TableHead>
                        <TableHead>Payment Method</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Cashier</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="font-medium">{transaction.id}</TableCell>
                          <TableCell>{transaction.patientName}</TableCell>
                          <TableCell>{transaction.prescriptionId}</TableCell>
                          <TableCell>${transaction.totalAmount.toFixed(2)}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {transaction.paymentMethod}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {format(new Date(transaction.createdAt), "MMM dd, yyyy HH:mm")}
                          </TableCell>
                          <TableCell>{transaction.cashier}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  toast.info(`Printing receipt for transaction ${transaction.id}`);
                                }}
                                className="flex items-center gap-1"
                              >
                                <PrinterIcon className="h-3 w-3" />
                                Print
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  toast.info(`Viewing transaction details for ${transaction.id}`);
                                }}
                                className="flex items-center gap-1"
                              >
                                <Eye className="h-3 w-3" />
                                View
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

          <TabsContent value="notifications" className="space-y-6">
            <Card className="medical-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Pharmacy Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {lowStockCount > 0 && (
                  <div className="p-4 border border-orange-200 bg-orange-50 rounded-lg dark:border-orange-800 dark:bg-orange-900/20">
                    <div className="flex items-center gap-2 text-orange-800 dark:text-orange-300">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="font-medium">Low Stock Alert</span>
                    </div>
                    <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                      {lowStockCount} medicine(s) are running low on stock and need to be restocked
                    </p>
                  </div>
                )}
                {expiredCount > 0 && (
                  <div className="p-4 border border-red-200 bg-red-50 rounded-lg dark:border-red-800 dark:bg-red-900/20">
                    <div className="flex items-center gap-2 text-red-800 dark:text-red-300">
                      <AlertCircle className="h-4 w-4" />
                      <span className="font-medium">Expired Medicine Alert</span>
                    </div>
                    <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                      {expiredCount} medicine(s) have expired and should be removed from inventory
                    </p>
                  </div>
                )}
                {pendingPrescriptions > 0 && (
                  <div className="p-4 border border-blue-200 bg-blue-50 rounded-lg dark:border-blue-800 dark:bg-blue-900/20">
                    <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300">
                      <Clock className="h-4 w-4" />
                      <span className="font-medium">Pending Prescriptions</span>
                    </div>
                    <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                      {pendingPrescriptions} prescription(s) are waiting to be dispensed
                    </p>
                  </div>
                )}
                {lowStockCount === 0 && expiredCount === 0 && pendingPrescriptions === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                    <p>All good! No urgent notifications at this time.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Dispense Prescription Dialog */}
        <Dialog open={showDispenseDialog} onOpenChange={setShowDispenseDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Dispense Prescription</DialogTitle>
            </DialogHeader>
            {dispensingPrescription && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Patient</Label>
                    <p className="text-sm">{dispensingPrescription.patientName}</p>
                  </div>
                  <div>
                    <Label>Doctor</Label>
                    <p className="text-sm">{dispensingPrescription.doctorName}</p>
                  </div>
                </div>
                
                <div>
                  <Label>Medicines</Label>
                  <div className="space-y-2 mt-2">
                    {dispensingPrescription.medicines.map((med, idx) => (
                      <div key={idx} className="flex justify-between items-center p-2 border rounded">
                        <div>
                          <div className="font-medium">{med.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {med.quantity} × {med.dosage} - {med.frequency}
                          </div>
                        </div>
                        <div className="text-right">
                          <div>${((med.price || 0) * med.quantity).toFixed(2)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="paymentMethod">Payment Method</Label>
                    <Select value={billData.paymentMethod} onValueChange={value => 
                      setBillData({...billData, paymentMethod: value})
                    }>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Insurance">Insurance</SelectItem>
                        <SelectItem value="Check">Check</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="discount">Discount Amount</Label>
                      <Input
                        id="discount"
                        type="number"
                        step="0.01"
                        value={billData.discountAmount}
                        onChange={(e) => setBillData({...billData, discountAmount: parseFloat(e.target.value) || 0})}
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <Label htmlFor="insurance">Insurance Coverage</Label>
                      <Input
                        id="insurance"
                        type="number"
                        step="0.01"
                        value={billData.insuranceCoverage}
                        onChange={(e) => setBillData({...billData, insuranceCoverage: parseFloat(e.target.value) || 0})}
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center text-lg font-semibold">
                    <span>Total Amount:</span>
                    <span>${(dispensingPrescription.totalAmount || 0).toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setShowDispenseDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleDispensePrescription}>
                    Dispense & Generate Bill
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Add Medicine Dialog */}
        <Dialog open={showAddMedicineDialog} onOpenChange={setShowAddMedicineDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Medicine</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="medicineName">Medicine Name *</Label>
                  <Input
                    id="medicineName"
                    value={newMedicine.name}
                    onChange={(e) => setNewMedicine({...newMedicine, name: e.target.value})}
                    placeholder="Enter medicine name"
                  />
                </div>
                <div>
                  <Label htmlFor="genericName">Generic Name</Label>
                  <Input
                    id="genericName"
                    value={newMedicine.genericName}
                    onChange={(e) => setNewMedicine({...newMedicine, genericName: e.target.value})}
                    placeholder="Enter generic name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="batchNo">Batch Number *</Label>
                  <Input
                    id="batchNo"
                    value={newMedicine.batchNo}
                    onChange={(e) => setNewMedicine({...newMedicine, batchNo: e.target.value})}
                    placeholder="Enter batch number"
                  />
                </div>
                <div>
                  <Label htmlFor="supplier">Supplier</Label>
                  <Input
                    id="supplier"
                    value={newMedicine.supplier}
                    onChange={(e) => setNewMedicine({...newMedicine, supplier: e.target.value})}
                    placeholder="Enter supplier name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="quantity">Quantity *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={newMedicine.quantity}
                    onChange={(e) => setNewMedicine({...newMedicine, quantity: parseInt(e.target.value) || 0})}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="unitPrice">Unit Price *</Label>
                  <Input
                    id="unitPrice"
                    type="number"
                    step="0.01"
                    value={newMedicine.unitPrice}
                    onChange={(e) => setNewMedicine({...newMedicine, unitPrice: parseFloat(e.target.value) || 0})}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <Label htmlFor="minStock">Min Stock Level</Label>
                  <Input
                    id="minStock"
                    type="number"
                    value={newMedicine.minStockLevel}
                    onChange={(e) => setNewMedicine({...newMedicine, minStockLevel: parseInt(e.target.value) || 0})}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={newMedicine.category} onValueChange={value => 
                    setNewMedicine({...newMedicine, category: value})
                  }>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {MEDICINE_CATEGORIES.map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    type="date"
                    value={newMedicine.expiryDate}
                    onChange={(e) => setNewMedicine({...newMedicine, expiryDate: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setShowAddMedicineDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddMedicine}>
                  <Save className="h-4 w-4 mr-2" />
                  Add Medicine
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Update Stock Dialog */}
        <Dialog open={showUpdateStockDialog} onOpenChange={setShowUpdateStockDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Stock</DialogTitle>
            </DialogHeader>
            {selectedMedicine && (
              <div className="space-y-4">
                <div>
                  <Label>Medicine</Label>
                  <p className="text-sm">{selectedMedicine.name}</p>
                  <p className="text-xs text-muted-foreground">Current Stock: {selectedMedicine.quantity}</p>
                </div>
                <div>
                  <Label htmlFor="newQuantity">New Quantity</Label>
                  <Input
                    id="newQuantity"
                    type="number"
                    value={newStockQuantity}
                    onChange={(e) => setNewStockQuantity(parseInt(e.target.value) || 0)}
                    placeholder="Enter new quantity"
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setShowUpdateStockDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleUpdateStock}>
                    Update Stock
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Prescription Details Dialog */}
        <Dialog open={showPrescriptionDialog} onOpenChange={setShowPrescriptionDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Prescription Details</DialogTitle>
            </DialogHeader>
            {selectedPrescription && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Prescription ID</Label>
                    <p className="text-sm">{selectedPrescription.id}</p>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Badge className={getStatusBadge(selectedPrescription.status)}>
                      {selectedPrescription.status}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Patient</Label>
                    <p className="text-sm">{selectedPrescription.patientName}</p>
                  </div>
                  <div>
                    <Label>Doctor</Label>
                    <p className="text-sm">{selectedPrescription.doctorName}</p>
                  </div>
                </div>
                <div>
                  <Label>Medicines</Label>
                  <div className="space-y-2 mt-2">
                    {selectedPrescription.medicines.map((med, idx) => (
                      <div key={idx} className="p-2 border rounded">
                        <div className="font-medium">{med.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Dosage: {med.dosage} | Quantity: {med.quantity} | Frequency: {med.frequency}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Duration: {med.duration} | Price: ${(med.price || 0).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Created</Label>
                    <p className="text-sm">{format(new Date(selectedPrescription.createdAt), "MMM dd, yyyy HH:mm")}</p>
                  </div>
                  {selectedPrescription.dispensedAt && (
                    <div>
                      <Label>Dispensed</Label>
                      <p className="text-sm">{format(new Date(selectedPrescription.dispensedAt), "MMM dd, yyyy HH:mm")}</p>
                    </div>
                  )}
                </div>
                <div>
                  <Label>Total Amount</Label>
                  <p className="text-lg font-semibold">${(selectedPrescription.totalAmount || 0).toFixed(2)}</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
}