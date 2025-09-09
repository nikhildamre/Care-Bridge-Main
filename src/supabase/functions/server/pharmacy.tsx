// CareBridge Pharmacy API Endpoints
// Complete pharmacy management system with prescriptions, inventory, and billing

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};

interface Prescription {
  id: string;
  patient_id: string;
  patient_name: string;
  doctor_id: string;
  doctor_name: string;
  medicines: {
    name: string;
    dosage: string;
    quantity: number;
    frequency: string;
    duration: string;
    price?: number;
  }[];
  status: "pending" | "dispensed" | "partial" | "cancelled";
  created_at: string;
  dispensed_at?: string;
  total_amount?: number;
  notes?: string;
}

interface MedicineInventory {
  id: string;
  name: string;
  generic_name?: string;
  batch_no: string;
  quantity: number;
  unit_price: number;
  expiry_date: string;
  supplier: string;
  category: string;
  min_stock_level: number;
  status: "in_stock" | "low_stock" | "out_of_stock" | "expired";
  created_at: string;
  updated_at: string;
}

interface PharmacyTransaction {
  id: string;
  prescription_id: string;
  patient_id: string;
  patient_name: string;
  medicines: {
    name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }[];
  total_amount: number;
  payment_method: string;
  created_at: string;
  cashier: string;
  discount_amount?: number;
  tax_amount?: number;
  insurance_coverage?: number;
}

// Sample data for demo purposes
const SAMPLE_PRESCRIPTIONS: Prescription[] = [
  {
    id: "RX001",
    patient_id: "P001",
    patient_name: "John Smith",
    doctor_id: "D001",
    doctor_name: "Dr. Sarah Johnson",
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
    created_at: new Date().toISOString(),
    total_amount: 24.75
  },
  {
    id: "RX002",
    patient_id: "P002",
    patient_name: "Emily Davis",
    doctor_id: "D002",
    doctor_name: "Dr. Michael Chen",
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
    created_at: new Date(Date.now() - 86400000).toISOString(),
    dispensed_at: new Date().toISOString(),
    total_amount: 21.00
  }
];

const SAMPLE_INVENTORY: MedicineInventory[] = [
  {
    id: "MED001",
    name: "Amoxicillin 500mg",
    generic_name: "Amoxicillin",
    batch_no: "AMX2024001",
    quantity: 150,
    unit_price: 0.75,
    expiry_date: "2025-12-31",
    supplier: "Pharma Corp Ltd",
    category: "Antibiotics",
    min_stock_level: 50,
    status: "in_stock",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "MED002",
    name: "Paracetamol 500mg",
    generic_name: "Acetaminophen",
    batch_no: "PAR2024002",
    quantity: 25,
    unit_price: 0.45,
    expiry_date: "2024-06-30",
    supplier: "MediSupply Inc",
    category: "Analgesics",
    min_stock_level: 100,
    status: "low_stock",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: "MED003",
    name: "Metformin 500mg",
    generic_name: "Metformin HCl",
    batch_no: "MET2024003",
    quantity: 0,
    unit_price: 0.35,
    expiry_date: "2025-08-15",
    supplier: "DiabetesCare Pharma",
    category: "Antidiabetic",
    min_stock_level: 80,
    status: "out_of_stock",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SAMPLE_TRANSACTIONS: PharmacyTransaction[] = [
  {
    id: "TXN001",
    prescription_id: "RX002",
    patient_id: "P002",
    patient_name: "Emily Davis",
    medicines: [
      {
        name: "Metformin 500mg",
        quantity: 60,
        unit_price: 0.35,
        total_price: 21.00
      }
    ],
    total_amount: 21.00,
    payment_method: "Cash",
    created_at: new Date().toISOString(),
    cashier: "Pharmacist John"
  }
];

const handlePharmacyRequest = async (request: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    console.log(`Pharmacy API: ${method} ${path}`);

    // Parse request body for POST/PUT requests
    let body = null;
    if (method === "POST" || method === "PUT") {
      body = await request.json();
    }

    // Route handlers
    switch (true) {
      // Prescription endpoints
      case path === "/pharmacy/prescriptions" && method === "GET":
        return handleGetPrescriptions(url.searchParams);
      
      case path === "/pharmacy/prescriptions" && method === "POST":
        return handleAddPrescription(body);
      
      case path.startsWith("/pharmacy/prescriptions/") && method === "PUT":
        const prescriptionId = path.split("/").pop();
        return handleUpdatePrescription(prescriptionId!, body);
      
      case path.startsWith("/pharmacy/prescriptions/") && path.endsWith("/dispense") && method === "PUT":
        const dispensePrescriptionId = path.split("/")[3];
        return handleDispensePrescription(dispensePrescriptionId, body);

      // Inventory endpoints
      case path === "/pharmacy/inventory" && method === "GET":
        return handleGetInventory(url.searchParams);
      
      case path === "/pharmacy/inventory" && method === "POST":
        return handleAddMedicine(body);
      
      case path.startsWith("/pharmacy/inventory/") && method === "PUT":
        const medicineId = path.split("/").pop();
        return handleUpdateMedicine(medicineId!, body);
      
      case path.startsWith("/pharmacy/inventory/") && method === "DELETE":
        const deleteMedicineId = path.split("/").pop();
        return handleDeleteMedicine(deleteMedicineId!);

      // Transaction endpoints
      case path === "/pharmacy/transactions" && method === "GET":
        return handleGetTransactions(url.searchParams);
      
      case path === "/pharmacy/transactions" && method === "POST":
        return handleCreateTransaction(body);

      // Dashboard/Analytics endpoints
      case path === "/pharmacy/dashboard" && method === "GET":
        return handleGetDashboardData();
      
      case path === "/pharmacy/analytics" && method === "GET":
        return handleGetAnalytics(url.searchParams);

      // Alerts endpoints
      case path === "/pharmacy/alerts" && method === "GET":
        return handleGetAlerts();

      default:
        return new Response(
          JSON.stringify({ error: "Endpoint not found", path, method }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
  } catch (error) {
    console.error("Pharmacy API Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

// Prescription handlers
const handleGetPrescriptions = async (searchParams: URLSearchParams): Promise<Response> => {
  const status = searchParams.get("status");
  const patientId = searchParams.get("patient_id");
  const doctorId = searchParams.get("doctor_id");
  
  let filteredPrescriptions = [...SAMPLE_PRESCRIPTIONS];
  
  if (status && status !== "all") {
    filteredPrescriptions = filteredPrescriptions.filter(p => p.status === status);
  }
  
  if (patientId) {
    filteredPrescriptions = filteredPrescriptions.filter(p => p.patient_id === patientId);
  }
  
  if (doctorId) {
    filteredPrescriptions = filteredPrescriptions.filter(p => p.doctor_id === doctorId);
  }
  
  return new Response(
    JSON.stringify({ prescriptions: filteredPrescriptions }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

const handleAddPrescription = async (prescriptionData: any): Promise<Response> => {
  const newPrescription: Prescription = {
    id: `RX${String(SAMPLE_PRESCRIPTIONS.length + 1).padStart(3, '0')}`,
    ...prescriptionData,
    created_at: new Date().toISOString(),
    status: "pending"
  };
  
  SAMPLE_PRESCRIPTIONS.unshift(newPrescription);
  
  return new Response(
    JSON.stringify({ prescription: newPrescription, message: "Prescription added successfully" }),
    { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

const handleUpdatePrescription = async (prescriptionId: string, updateData: any): Promise<Response> => {
  const prescriptionIndex = SAMPLE_PRESCRIPTIONS.findIndex(p => p.id === prescriptionId);
  
  if (prescriptionIndex === -1) {
    return new Response(
      JSON.stringify({ error: "Prescription not found" }),
      { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
  
  SAMPLE_PRESCRIPTIONS[prescriptionIndex] = {
    ...SAMPLE_PRESCRIPTIONS[prescriptionIndex],
    ...updateData
  };
  
  return new Response(
    JSON.stringify({ prescription: SAMPLE_PRESCRIPTIONS[prescriptionIndex], message: "Prescription updated successfully" }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

const handleDispensePrescription = async (prescriptionId: string, dispenseData: any): Promise<Response> => {
  const prescriptionIndex = SAMPLE_PRESCRIPTIONS.findIndex(p => p.id === prescriptionId);
  
  if (prescriptionIndex === -1) {
    return new Response(
      JSON.stringify({ error: "Prescription not found" }),
      { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
  
  const prescription = SAMPLE_PRESCRIPTIONS[prescriptionIndex];
  
  // Check stock availability
  const unavailableMedicines = prescription.medicines.filter(med => {
    const inventoryItem = SAMPLE_INVENTORY.find(inv => inv.name === med.name);
    return !inventoryItem || inventoryItem.quantity < med.quantity;
  });
  
  if (unavailableMedicines.length > 0) {
    return new Response(
      JSON.stringify({ 
        error: "Insufficient stock", 
        unavailable_medicines: unavailableMedicines.map(m => m.name) 
      }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
  
  // Update prescription status
  SAMPLE_PRESCRIPTIONS[prescriptionIndex] = {
    ...prescription,
    status: "dispensed",
    dispensed_at: new Date().toISOString()
  };
  
  // Update inventory quantities
  prescription.medicines.forEach(med => {
    const inventoryIndex = SAMPLE_INVENTORY.findIndex(inv => inv.name === med.name);
    if (inventoryIndex !== -1) {
      SAMPLE_INVENTORY[inventoryIndex].quantity -= med.quantity;
      SAMPLE_INVENTORY[inventoryIndex].updated_at = new Date().toISOString();
      
      // Update status based on new quantity
      const item = SAMPLE_INVENTORY[inventoryIndex];
      if (item.quantity === 0) {
        item.status = "out_of_stock";
      } else if (item.quantity <= item.min_stock_level) {
        item.status = "low_stock";
      }
    }
  });
  
  // Create transaction record
  const transaction: PharmacyTransaction = {
    id: `TXN${String(SAMPLE_TRANSACTIONS.length + 1).padStart(3, '0')}`,
    prescription_id: prescriptionId,
    patient_id: prescription.patient_id,
    patient_name: prescription.patient_name,
    medicines: prescription.medicines.map(med => ({
      name: med.name,
      quantity: med.quantity,
      unit_price: med.price || 0,
      total_price: (med.price || 0) * med.quantity
    })),
    total_amount: prescription.total_amount || 0,
    payment_method: dispenseData.payment_method || "Cash",
    created_at: new Date().toISOString(),
    cashier: dispenseData.cashier || "Pharmacist",
    discount_amount: dispenseData.discount_amount,
    insurance_coverage: dispenseData.insurance_coverage
  };
  
  SAMPLE_TRANSACTIONS.unshift(transaction);
  
  return new Response(
    JSON.stringify({ 
      prescription: SAMPLE_PRESCRIPTIONS[prescriptionIndex], 
      transaction,
      message: "Prescription dispensed successfully" 
    }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

// Inventory handlers
const handleGetInventory = async (searchParams: URLSearchParams): Promise<Response> => {
  const category = searchParams.get("category");
  const status = searchParams.get("status");
  const search = searchParams.get("search");
  
  let filteredInventory = [...SAMPLE_INVENTORY];
  
  if (category && category !== "all") {
    filteredInventory = filteredInventory.filter(item => item.category === category);
  }
  
  if (status && status !== "all") {
    filteredInventory = filteredInventory.filter(item => item.status === status);
  }
  
  if (search) {
    const searchLower = search.toLowerCase();
    filteredInventory = filteredInventory.filter(item => 
      item.name.toLowerCase().includes(searchLower) ||
      item.generic_name?.toLowerCase().includes(searchLower) ||
      item.batch_no.toLowerCase().includes(searchLower) ||
      item.supplier.toLowerCase().includes(searchLower)
    );
  }
  
  return new Response(
    JSON.stringify({ inventory: filteredInventory }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

const handleAddMedicine = async (medicineData: any): Promise<Response> => {
  const newMedicine: MedicineInventory = {
    id: `MED${String(SAMPLE_INVENTORY.length + 1).padStart(3, '0')}`,
    ...medicineData,
    status: "in_stock",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  // Update status based on quantity and expiry
  const now = new Date();
  const expiryDate = new Date(newMedicine.expiry_date);
  
  if (expiryDate < now) {
    newMedicine.status = "expired";
  } else if (newMedicine.quantity === 0) {
    newMedicine.status = "out_of_stock";
  } else if (newMedicine.quantity <= newMedicine.min_stock_level) {
    newMedicine.status = "low_stock";
  }
  
  SAMPLE_INVENTORY.unshift(newMedicine);
  
  return new Response(
    JSON.stringify({ medicine: newMedicine, message: "Medicine added successfully" }),
    { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

const handleUpdateMedicine = async (medicineId: string, updateData: any): Promise<Response> => {
  const medicineIndex = SAMPLE_INVENTORY.findIndex(m => m.id === medicineId);
  
  if (medicineIndex === -1) {
    return new Response(
      JSON.stringify({ error: "Medicine not found" }),
      { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
  
  const updatedMedicine = {
    ...SAMPLE_INVENTORY[medicineIndex],
    ...updateData,
    updated_at: new Date().toISOString()
  };
  
  // Update status based on new quantity and expiry
  const now = new Date();
  const expiryDate = new Date(updatedMedicine.expiry_date);
  
  if (expiryDate < now) {
    updatedMedicine.status = "expired";
  } else if (updatedMedicine.quantity === 0) {
    updatedMedicine.status = "out_of_stock";
  } else if (updatedMedicine.quantity <= updatedMedicine.min_stock_level) {
    updatedMedicine.status = "low_stock";
  } else {
    updatedMedicine.status = "in_stock";
  }
  
  SAMPLE_INVENTORY[medicineIndex] = updatedMedicine;
  
  return new Response(
    JSON.stringify({ medicine: updatedMedicine, message: "Medicine updated successfully" }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

const handleDeleteMedicine = async (medicineId: string): Promise<Response> => {
  const medicineIndex = SAMPLE_INVENTORY.findIndex(m => m.id === medicineId);
  
  if (medicineIndex === -1) {
    return new Response(
      JSON.stringify({ error: "Medicine not found" }),
      { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
  
  const deletedMedicine = SAMPLE_INVENTORY.splice(medicineIndex, 1)[0];
  
  return new Response(
    JSON.stringify({ medicine: deletedMedicine, message: "Medicine deleted successfully" }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

// Transaction handlers
const handleGetTransactions = async (searchParams: URLSearchParams): Promise<Response> => {
  const startDate = searchParams.get("start_date");
  const endDate = searchParams.get("end_date");
  const patientId = searchParams.get("patient_id");
  
  let filteredTransactions = [...SAMPLE_TRANSACTIONS];
  
  if (startDate) {
    filteredTransactions = filteredTransactions.filter(t => 
      new Date(t.created_at) >= new Date(startDate)
    );
  }
  
  if (endDate) {
    filteredTransactions = filteredTransactions.filter(t => 
      new Date(t.created_at) <= new Date(endDate)
    );
  }
  
  if (patientId) {
    filteredTransactions = filteredTransactions.filter(t => t.patient_id === patientId);
  }
  
  return new Response(
    JSON.stringify({ transactions: filteredTransactions }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

const handleCreateTransaction = async (transactionData: any): Promise<Response> => {
  const newTransaction: PharmacyTransaction = {
    id: `TXN${String(SAMPLE_TRANSACTIONS.length + 1).padStart(3, '0')}`,
    ...transactionData,
    created_at: new Date().toISOString()
  };
  
  SAMPLE_TRANSACTIONS.unshift(newTransaction);
  
  return new Response(
    JSON.stringify({ transaction: newTransaction, message: "Transaction created successfully" }),
    { status: 201, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

// Dashboard and analytics handlers
const handleGetDashboardData = async (): Promise<Response> => {
  const today = new Date().toDateString();
  
  const pendingPrescriptions = SAMPLE_PRESCRIPTIONS.filter(p => p.status === "pending").length;
  const outOfStockMedicines = SAMPLE_INVENTORY.filter(m => m.status === "out_of_stock").length;
  const dispensedToday = SAMPLE_PRESCRIPTIONS.filter(p => 
    p.status === "dispensed" && 
    p.dispensed_at && 
    new Date(p.dispensed_at).toDateString() === today
  ).length;
  const totalSales = SAMPLE_TRANSACTIONS
    .filter(t => new Date(t.created_at).toDateString() === today)
    .reduce((sum, t) => sum + t.total_amount, 0);
  const lowStockCount = SAMPLE_INVENTORY.filter(m => m.status === "low_stock").length;
  const expiredCount = SAMPLE_INVENTORY.filter(m => m.status === "expired").length;
  
  return new Response(
    JSON.stringify({
      pending_prescriptions: pendingPrescriptions,
      out_of_stock_medicines: outOfStockMedicines,
      dispensed_today: dispensedToday,
      total_sales: totalSales,
      low_stock_count: lowStockCount,
      expired_count: expiredCount
    }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

const handleGetAnalytics = async (searchParams: URLSearchParams): Promise<Response> => {
  const period = searchParams.get("period") || "30";
  const periodDays = parseInt(period);
  const startDate = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000);
  
  const periodTransactions = SAMPLE_TRANSACTIONS.filter(t => 
    new Date(t.created_at) >= startDate
  );
  
  const totalRevenue = periodTransactions.reduce((sum, t) => sum + t.total_amount, 0);
  const totalTransactions = periodTransactions.length;
  const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;
  
  // Top selling medicines
  const medicinesSold: { [key: string]: { quantity: number, revenue: number } } = {};
  periodTransactions.forEach(t => {
    t.medicines.forEach(m => {
      if (!medicinesSold[m.name]) {
        medicinesSold[m.name] = { quantity: 0, revenue: 0 };
      }
      medicinesSold[m.name].quantity += m.quantity;
      medicinesSold[m.name].revenue += m.total_price;
    });
  });
  
  const topMedicines = Object.entries(medicinesSold)
    .sort(([,a], [,b]) => b.revenue - a.revenue)
    .slice(0, 10)
    .map(([name, data]) => ({ name, ...data }));
  
  return new Response(
    JSON.stringify({
      period_days: periodDays,
      total_revenue: totalRevenue,
      total_transactions: totalTransactions,
      average_transaction: averageTransaction,
      top_medicines: topMedicines
    }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

const handleGetAlerts = async (): Promise<Response> => {
  const alerts = [];
  
  // Low stock alerts
  const lowStockItems = SAMPLE_INVENTORY.filter(m => m.status === "low_stock");
  if (lowStockItems.length > 0) {
    alerts.push({
      type: "low_stock",
      severity: "warning",
      message: `${lowStockItems.length} medicine(s) are running low on stock`,
      items: lowStockItems.map(item => ({
        name: item.name,
        current_stock: item.quantity,
        min_stock: item.min_stock_level
      }))
    });
  }
  
  // Out of stock alerts
  const outOfStockItems = SAMPLE_INVENTORY.filter(m => m.status === "out_of_stock");
  if (outOfStockItems.length > 0) {
    alerts.push({
      type: "out_of_stock",
      severity: "error",
      message: `${outOfStockItems.length} medicine(s) are out of stock`,
      items: outOfStockItems.map(item => ({ name: item.name }))
    });
  }
  
  // Expired medicine alerts
  const expiredItems = SAMPLE_INVENTORY.filter(m => m.status === "expired");
  if (expiredItems.length > 0) {
    alerts.push({
      type: "expired",
      severity: "error",
      message: `${expiredItems.length} medicine(s) have expired`,
      items: expiredItems.map(item => ({
        name: item.name,
        expiry_date: item.expiry_date
      }))
    });
  }
  
  // Pending prescriptions alert
  const pendingPrescriptions = SAMPLE_PRESCRIPTIONS.filter(p => p.status === "pending");
  if (pendingPrescriptions.length > 0) {
    alerts.push({
      type: "pending_prescriptions",
      severity: "info",
      message: `${pendingPrescriptions.length} prescription(s) are pending`,
      count: pendingPrescriptions.length
    });
  }
  
  return new Response(
    JSON.stringify({ alerts }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
};

// Start the server
serve(handlePharmacyRequest, { port: 8000 });

export { handlePharmacyRequest };