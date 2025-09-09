# 🔗 CareBridge API Documentation

## 📋 **Overview**

CareBridge provides a comprehensive REST API built on Supabase with Deno Edge Functions. The API supports all healthcare workflows with role-based access control, real-time updates, and comprehensive error handling.

**Base URL:** `https://your-project.supabase.co/functions/v1/make-server-c5f7f431`

---

## 🔐 **Authentication**

### **Authentication Headers**
All protected endpoints require an Authorization header:
```
Authorization: Bearer <jwt_token>
```

### **Demo Mode Support**
The API supports demo mode for testing without a real backend:
```
Authorization: Bearer demo-token-<role>-<user_id>
```

### **Error Responses**
```json
{
  "error": "Authentication failed",
  "code": 401,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## 🏥 **Core Endpoints**

### **Health Check**
```http
GET /health
```
**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### **Authentication**
```http
POST /auth/signin
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com"
  },
  "profile": {
    "id": "uuid",
    "first_name": "John",
    "last_name": "Doe",
    "role": {
      "id": "doctor",
      "name": "Doctor"
    }
  },
  "session": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

---

## 👥 **Patient Management API**

### **Get Patients**
```http
GET /patients?search=<query>&status=<status>&limit=<number>&offset=<number>
```

**Query Parameters:**
- `search` (string): Search by name or MRN
- `status` (string): Filter by patient status (active, inactive)
- `limit` (number): Number of results (default: 50)
- `offset` (number): Pagination offset (default: 0)

**Response:**
```json
{
  "patients": [
    {
      "id": "uuid",
      "mrn": "MRN001234",
      "first_name": "Jane",
      "last_name": "Smith",
      "date_of_birth": "1985-03-15",
      "gender": "female",
      "phone": "+1-555-0123",
      "email": "jane.smith@email.com",
      "address": {
        "street": "123 Main St",
        "city": "Anytown",
        "state": "CA",
        "zip": "12345"
      },
      "emergency_contacts": [
        {
          "name": "John Smith",
          "relationship": "spouse",
          "phone": "+1-555-0124"
        }
      ],
      "insurance_info": [
        {
          "provider": "Blue Cross",
          "policy_number": "BC123456789",
          "group_number": "GRP001"
        }
      ],
      "allergies": [
        {
          "allergen": "Penicillin",
          "severity": "severe",
          "reaction": "anaphylaxis"
        }
      ],
      "conditions": [
        {
          "condition": "Hypertension",
          "icd_10": "I10",
          "status": "active"
        }
      ],
      "vitals": [
        {
          "recorded_at": "2024-01-15T10:30:00Z",
          "blood_pressure_systolic": 120,
          "blood_pressure_diastolic": 80,
          "heart_rate": 72,
          "temperature": 98.6,
          "recorded_by": {
            "first_name": "Sarah",
            "last_name": "Johnson"
          }
        }
      ]
    }
  ]
}
```

### **Create Patient**
```http
POST /patients
Content-Type: application/json

{
  "first_name": "Jane",
  "last_name": "Smith",
  "date_of_birth": "1985-03-15",
  "gender": "female",
  "phone": "+1-555-0123",
  "email": "jane.smith@email.com",
  "address": {
    "street": "123 Main St",
    "city": "Anytown",
    "state": "CA",
    "zip": "12345"
  }
}
```

### **Record Vitals**
```http
POST /vitals
Content-Type: application/json

{
  "patient_id": "uuid",
  "blood_pressure_systolic": 120,
  "blood_pressure_diastolic": 80,
  "heart_rate": 72,
  "temperature": 98.6,
  "respiratory_rate": 16,
  "oxygen_saturation": 98,
  "notes": "Patient resting comfortably"
}
```

---

## 🩺 **Doctor API**

### **Get Doctor's Appointments**
```http
GET /doctor/appointments?date=<date>&status=<status>&limit=<number>&offset=<number>
```

**Response:**
```json
{
  "appointments": [
    {
      "id": "uuid",
      "appointment_date": "2024-01-15T14:00:00Z",
      "duration": 30,
      "type": "routine",
      "status": "scheduled",
      "notes": "Annual checkup",
      "patients": {
        "id": "uuid",
        "first_name": "Jane",
        "last_name": "Smith",
        "mrn": "MRN001234",
        "date_of_birth": "1985-03-15"
      }
    }
  ]
}
```

### **Create Medical Encounter**
```http
POST /doctor/encounters
Content-Type: application/json

{
  "patient_id": "uuid",
  "encounter_date": "2024-01-15T14:00:00Z",
  "type": "office_visit",
  "chief_complaint": "Annual physical exam",
  "subjective": "Patient feels well, no acute complaints",
  "objective": "Vital signs stable, physical exam normal",
  "assessment": "Healthy adult, continue current management",
  "plan": "Return in 1 year for routine follow-up",
  "diagnosis_codes": ["Z00.00"],
  "procedure_codes": ["99213"]
}
```

### **Create Prescription**
```http
POST /doctor/prescriptions
Content-Type: application/json

{
  "patient_id": "uuid",
  "medication": "Lisinopril",
  "dosage": "10mg",
  "frequency": "once daily",
  "quantity": 30,
  "refills": 5,
  "instructions": "Take in the morning with food",
  "start_date": "2024-01-15",
  "end_date": "2024-07-15"
}
```

### **Order Lab Tests**
```http
POST /doctor/lab-orders
Content-Type: application/json

{
  "patient_id": "uuid",
  "tests": [
    {
      "test_code": "CBC",
      "test_name": "Complete Blood Count"
    },
    {
      "test_code": "CMP",
      "test_name": "Comprehensive Metabolic Panel"
    }
  ],
  "priority": "routine",
  "instructions": "Fasting required",
  "diagnosis": "Routine screening"
}
```

### **Get Lab Results**
```http
GET /doctor/lab-results?patient_id=<uuid>&status=<status>&limit=<number>&offset=<number>
```

### **Review Lab Results**
```http
PUT /doctor/lab-results/:id/review
Content-Type: application/json

{
  "notes": "Results within normal limits",
  "critical_alert": false
}
```

---

## 🧪 **Laboratory API**

### **Get Lab Queue**
```http
GET /lab/queue?priority=<priority>&status=<status>&limit=<number>&offset=<number>
```

**Response:**
```json
{
  "lab_orders": [
    {
      "id": "uuid",
      "order_date": "2024-01-15T09:00:00Z",
      "priority": "routine",
      "status": "pending",
      "tests": [
        {
          "test_code": "CBC",
          "test_name": "Complete Blood Count"
        }
      ],
      "patients": {
        "id": "uuid",
        "first_name": "Jane",
        "last_name": "Smith",
        "mrn": "MRN001234"
      },
      "ordered_by": {
        "first_name": "Dr. John",
        "last_name": "Wilson"
      }
    }
  ]
}
```

### **Update Lab Order Status**
```http
PUT /lab/orders/:id/status
Content-Type: application/json

{
  "status": "in_progress",
  "technician_notes": "Sample received and processing"
}
```

### **Create Lab Result**
```http
POST /lab/results
Content-Type: application/json

{
  "order_id": "uuid",
  "patient_id": "uuid",
  "test_type": "CBC",
  "results": {
    "WBC": {
      "value": 7.5,
      "unit": "K/uL",
      "reference_range": "4.0-11.0",
      "status": "normal"
    },
    "RBC": {
      "value": 4.2,
      "unit": "M/uL",
      "reference_range": "3.8-5.2",
      "status": "normal"
    }
  },
  "interpretation": "All values within normal limits",
  "critical_alert": false
}
```

### **Get Lab Equipment**
```http
GET /lab/equipment?status=<status>&type=<type>&limit=<number>&offset=<number>
```

### **Get Lab Metrics**
```http
GET /lab/metrics?start_date=<date>&end_date=<date>
```

**Response:**
```json
{
  "metrics": {
    "total_orders": 150,
    "completed_orders": 142,
    "pending_orders": 8,
    "critical_results": 3,
    "completion_rate": 95,
    "period": {
      "start_date": "2024-01-01T00:00:00Z",
      "end_date": "2024-01-15T23:59:59Z"
    }
  }
}
```

---

## 👩‍⚕️ **Nursing API**

### **Get Patient Assignments**
```http
GET /nurse/assignments?shift=<shift>&date=<date>&limit=<number>&offset=<number>
```

### **Record Medication Administration**
```http
POST /nurse/medication-administration
Content-Type: application/json

{
  "patient_id": "uuid",
  "prescription_id": "uuid",
  "medication": "Lisinopril 10mg",
  "dose_given": "10mg",
  "administration_time": "2024-01-15T08:00:00Z",
  "route": "oral",
  "site": "mouth",
  "nurse_notes": "Patient tolerated medication well"
}
```

### **Create Nursing Note**
```http
POST /nurse/notes
Content-Type: application/json

{
  "patient_id": "uuid",
  "note_type": "assessment",
  "content": "Patient appears comfortable, alert and oriented x3",
  "shift": "day",
  "priority": "routine"
}
```

### **Record Vital Signs**
```http
POST /nurse/vitals
Content-Type: application/json

{
  "patient_id": "uuid",
  "blood_pressure_systolic": 125,
  "blood_pressure_diastolic": 82,
  "heart_rate": 75,
  "temperature": 98.8,
  "respiratory_rate": 18,
  "oxygen_saturation": 97,
  "pain_score": 2,
  "notes": "Vital signs stable"
}
```

### **Get Patient Alerts**
```http
GET /nurse/alerts?patient_id=<uuid>&priority=<priority>&status=<status>
```

### **Create Shift Handoff**
```http
POST /nurse/handoffs
Content-Type: application/json

{
  "shift_date": "2024-01-15",
  "shift_type": "day",
  "patients": [
    {
      "patient_id": "uuid",
      "summary": "Stable patient, continue current care plan",
      "concerns": [],
      "pending_tasks": ["Lab draw at 0600"]
    }
  ],
  "general_notes": "All patients stable overnight"
}
```

---

## 🏪 **Pharmacy API**

### **Get Prescription Queue**
```http
GET /pharmacy/prescriptions?status=<status>&priority=<priority>&limit=<number>&offset=<number>
```

### **Dispense Medication**
```http
POST /pharmacy/dispense
Content-Type: application/json

{
  "prescription_id": "uuid",
  "quantity_dispensed": 30,
  "lot_number": "LOT123456",
  "expiration_date": "2025-12-31",
  "pharmacist_notes": "Counseled patient on side effects"
}
```

### **Check Drug Interactions**
```http
POST /pharmacy/drug-interactions
Content-Type: application/json

{
  "patient_id": "uuid",
  "new_medication": "Warfarin",
  "dosage": "5mg"
}
```

**Response:**
```json
{
  "interactions": [
    {
      "medication": "Aspirin",
      "severity": "major",
      "description": "Increased risk of bleeding",
      "recommendation": "Monitor INR closely"
    }
  ],
  "allergies": [],
  "contraindications": []
}
```

### **Update Inventory**
```http
PUT /pharmacy/inventory/:id
Content-Type: application/json

{
  "quantity": 100,
  "expiration_date": "2025-12-31",
  "lot_number": "LOT789012",
  "reorder_point": 20
}
```

### **Get Inventory Reports**
```http
GET /pharmacy/inventory/reports?type=<report_type>&start_date=<date>&end_date=<date>
```

---

## 🏢 **Receptionist API**

### **Patient Check-in**
```http
POST /receptionist/checkin
Content-Type: application/json

{
  "patient_id": "uuid",
  "appointment_id": "uuid",
  "checkin_time": "2024-01-15T14:00:00Z",
  "insurance_verified": true,
  "copay_collected": 25.00,
  "payment_method": "credit_card"
}
```

### **Insurance Verification**
```http
POST /receptionist/insurance/verify
Content-Type: application/json

{
  "patient_id": "uuid",
  "insurance_id": "uuid"
}
```

**Response:**
```json
{
  "eligibility": {
    "active": true,
    "effective_date": "2024-01-01",
    "termination_date": "2024-12-31",
    "copay": 25.00,
    "deductible": 1000.00,
    "deductible_met": 250.00
  },
  "benefits": {
    "office_visit": "covered",
    "lab_tests": "covered",
    "prescriptions": "covered"
  }
}
```

### **Visitor Management**
```http
POST /receptionist/visitors
Content-Type: application/json

{
  "visitor_name": "John Doe",
  "visiting_patient": "Jane Smith",
  "relationship": "spouse",
  "checkin_time": "2024-01-15T15:00:00Z",
  "purpose": "family_visit"
}
```

### **Payment Processing**
```http
POST /receptionist/payments
Content-Type: application/json

{
  "patient_id": "uuid",
  "amount": 25.00,
  "payment_method": "credit_card",
  "transaction_type": "copay",
  "reference_number": "TXN123456"
}
```

---

## 🔧 **Administrative API**

### **User Management**
```http
GET /admin/users?search=<query>&role=<role>&status=<status>&limit=<number>&offset=<number>
```

```http
POST /admin/users
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@hospital.com",
  "phone": "+1-555-0123",
  "role_id": "doctor",
  "hospital_id": "uuid",
  "department": "Internal Medicine",
  "license_number": "MD123456"
}
```

```http
PUT /admin/users/:id
Content-Type: application/json

{
  "status": "suspended",
  "reason": "Policy violation"
}
```

### **System Health**
```http
GET /admin/system-health
```

**Response:**
```json
{
  "database": {
    "status": "healthy",
    "latency": "< 10ms"
  },
  "storage": {
    "status": "healthy",
    "usage": "45%"
  },
  "authentication": {
    "status": "healthy",
    "active_sessions": 127
  },
  "api": {
    "status": "healthy",
    "requests_per_minute": 450
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### **Audit Logs**
```http
GET /admin/audit-logs?user_id=<uuid>&action=<action>&resource_type=<type>&start_date=<date>&end_date=<date>&limit=<number>&offset=<number>
```

**Response:**
```json
{
  "logs": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "action": "CREATE",
      "resource_type": "prescription",
      "resource_id": "uuid",
      "details": {
        "patient_id": "uuid",
        "medication": "Lisinopril"
      },
      "timestamp": "2024-01-15T10:30:00Z",
      "user": {
        "first_name": "Dr. John",
        "last_name": "Wilson",
        "email": "john.wilson@hospital.com"
      }
    }
  ]
}
```

### **System Reports**
```http
GET /admin/reports/:type?start_date=<date>&end_date=<date>
```

**Available Report Types:**
- `patient-summary`
- `user-activity`
- `system-usage`
- `financial-summary`
- `clinical-metrics`

### **Hospital Management**
```http
GET /admin/hospitals
```

```http
POST /admin/hospitals
Content-Type: application/json

{
  "name": "General Hospital",
  "address": "123 Medical Way",
  "city": "Healthcare City",
  "state": "CA",
  "zip": "12345",
  "phone": "+1-555-HOSPITAL"
}
```

### **Role Management**
```http
GET /admin/roles
```

**Response:**
```json
{
  "roles": [
    {
      "id": "admin",
      "name": "Administrator",
      "description": "Full system access",
      "permissions": ["read", "write", "delete", "admin"]
    },
    {
      "id": "doctor",
      "name": "Doctor",
      "description": "Clinical access",
      "permissions": ["read", "write", "clinical"]
    }
  ]
}
```

---

## 💰 **Billing & Insurance API**

### **Create Billing Entry**
```http
POST /billing/charges
Content-Type: application/json

{
  "patient_id": "uuid",
  "encounter_id": "uuid",
  "service_date": "2024-01-15",
  "charges": [
    {
      "cpt_code": "99213",
      "description": "Office visit",
      "amount": 150.00,
      "units": 1
    }
  ],
  "diagnosis_codes": ["Z00.00"],
  "provider_id": "uuid"
}
```

### **Submit Insurance Claim**
```http
POST /billing/claims
Content-Type: application/json

{
  "patient_id": "uuid",
  "insurance_id": "uuid",
  "charges": [
    {
      "cpt_code": "99213",
      "amount": 150.00,
      "diagnosis": "Z00.00"
    }
  ],
  "provider_npi": "1234567890"
}
```

### **Process Payment**
```http
POST /billing/payments
Content-Type: application/json

{
  "patient_id": "uuid",
  "amount": 25.00,
  "payment_method": "credit_card",
  "transaction_id": "TXN123456",
  "applied_to": [
    {
      "charge_id": "uuid",
      "amount": 25.00
    }
  ]
}
```

### **Insurance Eligibility Check**
```http
POST /insurance/eligibility
Content-Type: application/json

{
  "patient_id": "uuid",
  "insurance_id": "uuid",
  "service_date": "2024-01-15"
}
```

---

## 📊 **Real-time Features**

### **WebSocket Subscriptions**
CareBridge supports real-time updates via Supabase subscriptions:

```javascript
// Subscribe to patient updates
const subscription = supabase
  .channel('patient_updates')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'patients'
  }, (payload) => {
    console.log('Patient updated:', payload);
  })
  .subscribe();
```

**Available Channels:**
- `patient_updates` - Patient record changes
- `appointment_updates` - Appointment changes
- `lab_results` - New lab results
- `notifications` - User notifications
- `system_alerts` - System-wide alerts

---

## 🚨 **Error Handling**

### **Standard Error Response**
```json
{
  "error": "Error description",
  "code": 400,
  "details": {
    "field": "Additional error details"
  },
  "timestamp": "2024-01-15T10:30:00Z",
  "request_id": "uuid"
}
```

### **HTTP Status Codes**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `500` - Internal Server Error

### **Rate Limiting**
- **Rate Limit**: 1000 requests per hour per user
- **Burst Limit**: 100 requests per minute
- **Headers**: `X-RateLimit-Remaining`, `X-RateLimit-Reset`

---

## 🔧 **SDK & Integration**

### **JavaScript/TypeScript SDK**
```javascript
import { CareBridgeAPI } from '@carebridge/sdk';

const api = new CareBridgeAPI({
  baseURL: 'https://your-project.supabase.co/functions/v1/make-server-c5f7f431',
  apiKey: 'your-api-key'
});

// Get patients
const patients = await api.patients.list({
  search: 'john',
  limit: 10
});

// Create appointment
const appointment = await api.appointments.create({
  patient_id: 'uuid',
  doctor_id: 'uuid',
  appointment_date: '2024-01-15T14:00:00Z',
  duration: 30
});
```

### **Python SDK**
```python
from carebridge import CareBridgeAPI

api = CareBridgeAPI(
    base_url='https://your-project.supabase.co/functions/v1/make-server-c5f7f431',
    api_key='your-api-key'
)

# Get lab results
results = api.lab.get_results(
    patient_id='uuid',
    status='pending_review'
)
```

---

## 📝 **API Versioning**

- **Current Version**: v1
- **Version Header**: `Accept: application/vnd.carebridge.v1+json`
- **Deprecation Policy**: 12 months notice for breaking changes
- **Backwards Compatibility**: Maintained for minor versions

---

## 🔐 **Security**

### **Authentication Methods**
1. **JWT Tokens**: Standard authentication for web apps
2. **API Keys**: Server-to-server integration
3. **OAuth 2.0**: Third-party application access
4. **Demo Tokens**: Testing and demonstration

### **Data Protection**
- **Encryption**: TLS 1.3 for all communications
- **HIPAA Compliance**: Healthcare data protection
- **Data Anonymization**: PII protection in logs
- **Access Logging**: Complete audit trail

### **API Security Features**
- **Rate Limiting**: Prevents abuse
- **IP Whitelisting**: Restrict access by IP
- **CORS Configuration**: Cross-origin request control
- **Input Validation**: Prevent injection attacks

---

*This API documentation is automatically updated with each release. For the latest changes, see the [CHANGELOG](CHANGELOG.md).*