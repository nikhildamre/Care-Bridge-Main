-- Billing and Insurance Schema for CareBridge
-- This migration adds comprehensive billing and insurance management tables

-- Drop existing tables if they exist (for clean migration)
DROP TABLE IF EXISTS billing_payments CASCADE;
DROP TABLE IF EXISTS billing_services CASCADE;
DROP TABLE IF EXISTS billing_invoices CASCADE;
DROP TABLE IF EXISTS insurance_verifications CASCADE;
DROP TABLE IF EXISTS insurance_auth_requests CASCADE;
DROP TABLE IF EXISTS patient_insurance CASCADE;
DROP TABLE IF EXISTS insurance_providers CASCADE;
DROP TABLE IF EXISTS medical_services CASCADE;

-- Create insurance providers table
CREATE TABLE insurance_providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('government', 'private', 'self-pay')),
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    website VARCHAR(255),
    address TEXT,
    eligibility_endpoint VARCHAR(255),
    claims_endpoint VARCHAR(255),
    auth_required BOOLEAN DEFAULT false,
    copay_required BOOLEAN DEFAULT false,
    deductible_info TEXT,
    coverage_details TEXT,
    network_providers TEXT[],
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create patient insurance table
CREATE TABLE patient_insurance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    provider_id UUID NOT NULL REFERENCES insurance_providers(id) ON DELETE CASCADE,
    policy_number VARCHAR(100) NOT NULL,
    group_number VARCHAR(100),
    subscriber_name VARCHAR(255) NOT NULL,
    subscriber_id VARCHAR(100),
    relationship_to_subscriber VARCHAR(20) NOT NULL CHECK (relationship_to_subscriber IN ('self', 'spouse', 'child', 'other')),
    effective_date DATE NOT NULL,
    expiration_date DATE,
    copay_amount DECIMAL(10,2),
    deductible_amount DECIMAL(10,2),
    deductible_met DECIMAL(10,2) DEFAULT 0,
    out_of_pocket_max DECIMAL(10,2),
    out_of_pocket_met DECIMAL(10,2) DEFAULT 0,
    is_primary BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    verification_status VARCHAR(20) DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'denied', 'expired')),
    verification_date TIMESTAMP WITH TIME ZONE,
    verification_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create insurance verifications table
CREATE TABLE insurance_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_insurance_id UUID NOT NULL REFERENCES patient_insurance(id) ON DELETE CASCADE,
    verification_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'inactive', 'suspended', 'terminated')),
    eligibility_confirmed BOOLEAN DEFAULT false,
    benefits_confirmed BOOLEAN DEFAULT false,
    copay_amount DECIMAL(10,2),
    deductible_remaining DECIMAL(10,2),
    out_of_pocket_remaining DECIMAL(10,2),
    prior_auth_required BOOLEAN DEFAULT false,
    covered_services TEXT[],
    non_covered_services TEXT[],
    notes TEXT,
    verified_by UUID REFERENCES users(id),
    response_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create insurance authorization requests table
CREATE TABLE insurance_auth_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    insurance_id UUID NOT NULL REFERENCES patient_insurance(id) ON DELETE CASCADE,
    service_codes TEXT[] NOT NULL,
    service_description TEXT NOT NULL,
    requested_date TIMESTAMP WITH TIME ZONE NOT NULL,
    service_date DATE NOT NULL,
    provider_id UUID REFERENCES users(id),
    diagnosis_codes TEXT[],
    clinical_notes TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied', 'expired')),
    auth_number VARCHAR(50),
    approved_units INTEGER,
    expiration_date DATE,
    denial_reason TEXT,
    reviewer_notes TEXT,
    submitted_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create medical services table (for billing codes and pricing)
CREATE TABLE medical_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    base_price DECIMAL(10,2) NOT NULL,
    relative_value_units DECIMAL(8,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create billing invoices table
CREATE TABLE billing_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    appointment_id UUID REFERENCES appointments(id),
    service_date DATE NOT NULL,
    due_date DATE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    paid_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    balance_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled', 'partial')),
    insurance_claim_id UUID,
    payment_method VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create billing services table (line items on invoices)
CREATE TABLE billing_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES billing_invoices(id) ON DELETE CASCADE,
    code VARCHAR(20) NOT NULL,
    description TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    provider_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create billing payments table
CREATE TABLE billing_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES billing_invoices(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    payment_date TIMESTAMP WITH TIME ZONE NOT NULL,
    reference_number VARCHAR(100),
    transaction_id VARCHAR(100),
    processor VARCHAR(100),
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create insurance claims table (separate from invoices for tracking claims)
CREATE TABLE insurance_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    invoice_id UUID NOT NULL REFERENCES billing_invoices(id) ON DELETE CASCADE,
    insurance_provider VARCHAR(255) NOT NULL,
    policy_number VARCHAR(100) NOT NULL,
    group_number VARCHAR(100),
    claim_number VARCHAR(100) NOT NULL,
    auth_number VARCHAR(50),
    submitted_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'processing', 'approved', 'denied', 'paid')),
    claim_amount DECIMAL(10,2) NOT NULL,
    approved_amount DECIMAL(10,2),
    paid_amount DECIMAL(10,2),
    denial_reason TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_patient_insurance_patient_id ON patient_insurance(patient_id);
CREATE INDEX idx_patient_insurance_provider_id ON patient_insurance(provider_id);
CREATE INDEX idx_patient_insurance_verification_status ON patient_insurance(verification_status);
CREATE INDEX idx_patient_insurance_is_primary ON patient_insurance(is_primary);
CREATE INDEX idx_patient_insurance_is_active ON patient_insurance(is_active);

CREATE INDEX idx_insurance_verifications_patient_insurance_id ON insurance_verifications(patient_insurance_id);
CREATE INDEX idx_insurance_verifications_verification_date ON insurance_verifications(verification_date);

CREATE INDEX idx_insurance_auth_requests_patient_id ON insurance_auth_requests(patient_id);
CREATE INDEX idx_insurance_auth_requests_insurance_id ON insurance_auth_requests(insurance_id);
CREATE INDEX idx_insurance_auth_requests_status ON insurance_auth_requests(status);
CREATE INDEX idx_insurance_auth_requests_service_date ON insurance_auth_requests(service_date);

CREATE INDEX idx_billing_invoices_patient_id ON billing_invoices(patient_id);
CREATE INDEX idx_billing_invoices_status ON billing_invoices(status);
CREATE INDEX idx_billing_invoices_service_date ON billing_invoices(service_date);
CREATE INDEX idx_billing_invoices_due_date ON billing_invoices(due_date);
CREATE INDEX idx_billing_invoices_invoice_number ON billing_invoices(invoice_number);

CREATE INDEX idx_billing_services_invoice_id ON billing_services(invoice_id);
CREATE INDEX idx_billing_services_code ON billing_services(code);
CREATE INDEX idx_billing_services_category ON billing_services(category);

CREATE INDEX idx_billing_payments_invoice_id ON billing_payments(invoice_id);
CREATE INDEX idx_billing_payments_payment_date ON billing_payments(payment_date);
CREATE INDEX idx_billing_payments_status ON billing_payments(status);

CREATE INDEX idx_insurance_claims_patient_id ON insurance_claims(patient_id);
CREATE INDEX idx_insurance_claims_invoice_id ON insurance_claims(invoice_id);
CREATE INDEX idx_insurance_claims_status ON insurance_claims(status);
CREATE INDEX idx_insurance_claims_submitted_date ON insurance_claims(submitted_date);

CREATE INDEX idx_medical_services_code ON medical_services(code);
CREATE INDEX idx_medical_services_category ON medical_services(category);
CREATE INDEX idx_medical_services_is_active ON medical_services(is_active);

-- Create triggers for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_insurance_providers_updated_at BEFORE UPDATE ON insurance_providers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_patient_insurance_updated_at BEFORE UPDATE ON patient_insurance FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_insurance_auth_requests_updated_at BEFORE UPDATE ON insurance_auth_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_medical_services_updated_at BEFORE UPDATE ON medical_services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_billing_invoices_updated_at BEFORE UPDATE ON billing_invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_insurance_claims_updated_at BEFORE UPDATE ON insurance_claims FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to automatically update invoice totals when services are added/updated
CREATE OR REPLACE FUNCTION update_invoice_totals()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE billing_invoices 
    SET total_amount = (
        SELECT COALESCE(SUM(total_price), 0) 
        FROM billing_services 
        WHERE invoice_id = COALESCE(NEW.invoice_id, OLD.invoice_id)
    ),
    balance_amount = total_amount - paid_amount,
    updated_at = CURRENT_TIMESTAMP
    WHERE id = COALESCE(NEW.invoice_id, OLD.invoice_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

CREATE TRIGGER update_invoice_totals_on_service_change 
    AFTER INSERT OR UPDATE OR DELETE ON billing_services 
    FOR EACH ROW EXECUTE FUNCTION update_invoice_totals();

-- Create function to update invoice totals when payments are made
CREATE OR REPLACE FUNCTION update_invoice_payment_totals()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE billing_invoices 
    SET paid_amount = (
        SELECT COALESCE(SUM(amount), 0) 
        FROM billing_payments 
        WHERE invoice_id = COALESCE(NEW.invoice_id, OLD.invoice_id)
        AND status = 'completed'
    ),
    updated_at = CURRENT_TIMESTAMP
    WHERE id = COALESCE(NEW.invoice_id, OLD.invoice_id);
    
    -- Update balance amount
    UPDATE billing_invoices 
    SET balance_amount = total_amount - paid_amount,
        status = CASE 
            WHEN balance_amount <= 0 THEN 'paid'
            WHEN paid_amount > 0 AND balance_amount > 0 THEN 'partial'
            ELSE status
        END,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = COALESCE(NEW.invoice_id, OLD.invoice_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

CREATE TRIGGER update_invoice_payment_totals_on_payment_change 
    AFTER INSERT OR UPDATE OR DELETE ON billing_payments 
    FOR EACH ROW EXECUTE FUNCTION update_invoice_payment_totals();

-- Create RLS policies
ALTER TABLE insurance_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_insurance ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_auth_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE insurance_claims ENABLE ROW LEVEL SECURITY;

-- RLS policies for insurance providers (public read, admin write)
CREATE POLICY "Insurance providers are viewable by all authenticated users" ON insurance_providers
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Insurance providers are editable by admin users" ON insurance_providers
    FOR ALL USING (
        auth.jwt() ->> 'role' = 'admin' OR 
        auth.jwt() ->> 'role' = 'receptionist'
    );

-- RLS policies for patient insurance
CREATE POLICY "Patient insurance is viewable by healthcare staff" ON patient_insurance
    FOR SELECT USING (
        auth.jwt() ->> 'role' IN ('admin', 'doctor', 'nurse', 'receptionist')
    );

CREATE POLICY "Patient insurance is editable by authorized staff" ON patient_insurance
    FOR ALL USING (
        auth.jwt() ->> 'role' IN ('admin', 'receptionist')
    );

-- RLS policies for billing
CREATE POLICY "Billing records are viewable by billing staff" ON billing_invoices
    FOR SELECT USING (
        auth.jwt() ->> 'role' IN ('admin', 'doctor', 'receptionist')
    );

CREATE POLICY "Billing records are editable by billing staff" ON billing_invoices
    FOR ALL USING (
        auth.jwt() ->> 'role' IN ('admin', 'receptionist')
    );

-- Similar policies for other billing tables
CREATE POLICY "Billing services are viewable by billing staff" ON billing_services
    FOR SELECT USING (
        auth.jwt() ->> 'role' IN ('admin', 'doctor', 'receptionist')
    );

CREATE POLICY "Billing services are editable by billing staff" ON billing_services
    FOR ALL USING (
        auth.jwt() ->> 'role' IN ('admin', 'receptionist')
    );

CREATE POLICY "Billing payments are viewable by billing staff" ON billing_payments
    FOR SELECT USING (
        auth.jwt() ->> 'role' IN ('admin', 'doctor', 'receptionist')
    );

CREATE POLICY "Billing payments are editable by billing staff" ON billing_payments
    FOR ALL USING (
        auth.jwt() ->> 'role' IN ('admin', 'receptionist')
    );

-- Create views for easier querying
CREATE VIEW billing_invoice_details AS
SELECT 
    bi.*,
    p.first_name || ' ' || p.last_name as patient_name,
    p.mrn as patient_mrn,
    COALESCE(bs.service_count, 0) as service_count,
    COALESCE(bp.payment_count, 0) as payment_count
FROM billing_invoices bi
LEFT JOIN patients p ON bi.patient_id = p.id
LEFT JOIN (
    SELECT invoice_id, COUNT(*) as service_count
    FROM billing_services
    GROUP BY invoice_id
) bs ON bi.id = bs.invoice_id
LEFT JOIN (
    SELECT invoice_id, COUNT(*) as payment_count
    FROM billing_payments
    WHERE status = 'completed'
    GROUP BY invoice_id
) bp ON bi.id = bp.invoice_id;

CREATE VIEW patient_insurance_details AS
SELECT 
    pi.*,
    p.first_name || ' ' || p.last_name as patient_name,
    p.mrn as patient_mrn,
    ip.name as provider_name,
    ip.type as provider_type,
    ip.auth_required,
    ip.copay_required
FROM patient_insurance pi
LEFT JOIN patients p ON pi.patient_id = p.id
LEFT JOIN insurance_providers ip ON pi.provider_id = ip.id;

-- Grant necessary permissions
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Create comment on tables
COMMENT ON TABLE insurance_providers IS 'Insurance provider companies and their details';
COMMENT ON TABLE patient_insurance IS 'Patient insurance policies and coverage details';
COMMENT ON TABLE insurance_verifications IS 'Insurance verification records and eligibility checks';
COMMENT ON TABLE insurance_auth_requests IS 'Prior authorization requests for medical services';
COMMENT ON TABLE medical_services IS 'Medical service codes and pricing information';
COMMENT ON TABLE billing_invoices IS 'Patient billing invoices and statements';
COMMENT ON TABLE billing_services IS 'Individual services and charges on invoices';
COMMENT ON TABLE billing_payments IS 'Payment records and transactions';
COMMENT ON TABLE insurance_claims IS 'Insurance claims submitted to providers';