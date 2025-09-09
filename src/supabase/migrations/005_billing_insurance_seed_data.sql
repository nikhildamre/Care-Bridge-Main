-- Seed data for billing and insurance tables
-- This migration populates the billing and insurance tables with sample data

-- Insert sample insurance providers
INSERT INTO insurance_providers (id, name, type, phone, email, website, auth_required, copay_required, coverage_details) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Blue Cross Blue Shield', 'private', '1-800-BCBS-123', 'claims@bcbs.com', 'https://www.bcbs.com', true, true, 'Comprehensive health coverage with nationwide network'),
('550e8400-e29b-41d4-a716-446655440002', 'Aetna', 'private', '1-800-AETNA-01', 'support@aetna.com', 'https://www.aetna.com', false, true, 'PPO and HMO plans with extensive provider network'),
('550e8400-e29b-41d4-a716-446655440003', 'Medicare', 'government', '1-800-MEDICARE', 'info@medicare.gov', 'https://www.medicare.gov', false, false, 'Federal health insurance program for seniors'),
('550e8400-e29b-41d4-a716-446655440004', 'Medicaid', 'government', '1-800-MEDICAID', 'info@medicaid.gov', 'https://www.medicaid.gov', false, false, 'State and federal health insurance for low-income individuals'),
('550e8400-e29b-41d4-a716-446655440005', 'UnitedHealthcare', 'private', '1-800-UHC-CARE', 'support@uhc.com', 'https://www.uhc.com', true, true, 'National health insurance with diverse plan options'),
('550e8400-e29b-41d4-a716-446655440006', 'Cigna', 'private', '1-800-CIGNA-24', 'customer@cigna.com', 'https://www.cigna.com', false, true, 'Global health service company with focus on wellness'),
('550e8400-e29b-41d4-a716-446655440007', 'Self-Pay', 'self-pay', 'N/A', NULL, NULL, false, false, 'Self-pay patients without insurance coverage');

-- Insert sample medical services with CPT codes
INSERT INTO medical_services (id, code, description, category, base_price, relative_value_units) VALUES
('650e8400-e29b-41d4-a716-446655440001', '99213', 'Office Visit - Established Patient (Level 3)', 'Evaluation and Management', 200.00, 1.42),
('650e8400-e29b-41d4-a716-446655440002', '99214', 'Office Visit - Established Patient (Level 4)', 'Evaluation and Management', 300.00, 2.04),
('650e8400-e29b-41d4-a716-446655440003', '99215', 'Office Visit - Established Patient (Level 5)', 'Evaluation and Management', 400.00, 2.85),
('650e8400-e29b-41d4-a716-446655440004', '99203', 'Office Visit - New Patient (Level 3)', 'Evaluation and Management', 250.00, 1.88),
('650e8400-e29b-41d4-a716-446655440005', '99204', 'Office Visit - New Patient (Level 4)', 'Evaluation and Management', 350.00, 2.71),
('650e8400-e29b-41d4-a716-446655440006', '99205', 'Office Visit - New Patient (Level 5)', 'Evaluation and Management', 450.00, 3.92),
('650e8400-e29b-41d4-a716-446655440007', '80053', 'Comprehensive Metabolic Panel', 'Laboratory', 125.00, 0.94),
('650e8400-e29b-41d4-a716-446655440008', '85025', 'Complete Blood Count with Differential', 'Laboratory', 75.00, 0.62),
('650e8400-e29b-41d4-a716-446655440009', '80061', 'Lipid Panel', 'Laboratory', 100.00, 0.81),
('650e8400-e29b-41d4-a716-446655440010', '85610', 'Prothrombin Time', 'Laboratory', 50.00, 0.35),
('650e8400-e29b-41d4-a716-446655440011', '93000', 'Electrocardiogram (ECG)', 'Cardiology', 150.00, 0.68),
('650e8400-e29b-41d4-a716-446655440012', '71020', 'Chest X-ray', 'Radiology', 200.00, 1.15),
('650e8400-e29b-41d4-a716-446655440013', '73610', 'Ankle X-ray', 'Radiology', 180.00, 1.02),
('650e8400-e29b-41d4-a716-446655440014', '90471', 'Immunization Administration', 'Preventive Care', 25.00, 0.18),
('650e8400-e29b-41d4-a716-446655440015', '90732', 'Pneumococcal Vaccine', 'Preventive Care', 120.00, 0.85),
('650e8400-e29b-41d4-a716-446655440016', '36415', 'Venipuncture', 'Laboratory', 30.00, 0.21),
('650e8400-e29b-41d4-a716-446655440017', '12001', 'Simple Repair - Superficial Wounds', 'Surgery', 275.00, 1.96),
('650e8400-e29b-41d4-a716-446655440018', '45330', 'Flexible Sigmoidoscopy', 'Gastroenterology', 500.00, 3.58),
('650e8400-e29b-41d4-a716-446655440019', '77067', 'Screening Mammography', 'Radiology', 300.00, 2.14),
('650e8400-e29b-41d4-a716-446655440020', '81001', 'Urinalysis', 'Laboratory', 40.00, 0.28);

-- Insert sample patient insurance policies
-- Note: These reference existing patients from the previous seed data
INSERT INTO patient_insurance (id, patient_id, provider_id, policy_number, group_number, subscriber_name, relationship_to_subscriber, effective_date, expiration_date, copay_amount, deductible_amount, deductible_met, is_primary, is_active, verification_status) VALUES
-- John Smith - Blue Cross Blue Shield
('750e8400-e29b-41d4-a716-446655440001', 'b8a3e6d5-9c7f-4a6b-8e5d-2c1a9f8e7d6c', '550e8400-e29b-41d4-a716-446655440001', 'BCBS123456789', 'GRP001', 'John Smith', 'self', '2024-01-01', '2024-12-31', 25.00, 1000.00, 250.00, true, true, 'verified'),

-- Maria Garcia - Aetna
('750e8400-e29b-41d4-a716-446655440002', 'c9b4f7e6-0d8g-5b7c-9f6e-3d2b0g9f8e7d', '550e8400-e29b-41d4-a716-446655440002', 'AET987654321', 'GRP002', 'Maria Garcia', 'self', '2024-01-01', '2024-12-31', 30.00, 500.00, 0.00, true, true, 'verified'),

-- Robert Johnson - UnitedHealthcare
('750e8400-e29b-41d4-a716-446655440003', 'd0c5g8f7-1e9h-6c8d-0g7f-4e3c1h0g9f8e', '550e8400-e29b-41d4-a716-446655440005', 'UHC555666777', 'GRP003', 'Robert Johnson', 'self', '2024-01-01', '2024-12-31', 20.00, 1500.00, 500.00, true, true, 'pending'),

-- Emily Davis - Cigna
('750e8400-e29b-41d4-a716-446655440004', 'e1d6h9g8-2f0i-7d9e-1h8g-5f4d2i1h0g9f', '550e8400-e29b-41d4-a716-446655440006', 'CIGNA444333222', 'GRP004', 'Emily Davis', 'self', '2024-01-01', '2024-12-31', 35.00, 750.00, 150.00, true, true, 'verified'),

-- Michael Wilson - Medicare + Supplement
('750e8400-e29b-41d4-a716-446655440005', 'f2e7i0h9-3g1j-8e0f-2i9h-6g5e3j2i1h0g', '550e8400-e29b-41d4-a716-446655440003', 'MEDICARE123456', NULL, 'Michael Wilson', 'self', '2024-01-01', NULL, 0.00, 0.00, 0.00, true, true, 'verified'),

-- Sarah Anderson - Blue Cross Blue Shield (secondary)
('750e8400-e29b-41d4-a716-446655440006', 'g3f8j1i0-4h2k-9f1g-3j0i-7h6f4k3j2i1h', '550e8400-e29b-41d4-a716-446655440001', 'BCBS987123456', 'GRP005', 'David Anderson', 'spouse', '2024-01-01', '2024-12-31', 25.00, 1000.00, 100.00, false, true, 'verified');

-- Insert sample insurance verifications
INSERT INTO insurance_verifications (id, patient_insurance_id, verification_date, status, eligibility_confirmed, benefits_confirmed, copay_amount, deductible_remaining, prior_auth_required, covered_services, verified_by) VALUES
('850e8400-e29b-41d4-a716-446655440001', '750e8400-e29b-41d4-a716-446655440001', '2024-01-15 10:00:00-05', 'active', true, true, 25.00, 750.00, false, ARRAY['99213', '99214', '80053', '85025'], 'h4g9k2j1-5i3l-0g2h-4k1j-8i7g5l4k3j2i'),

('850e8400-e29b-41d4-a716-446655440002', '750e8400-e29b-41d4-a716-446655440002', '2024-01-16 14:30:00-05', 'active', true, true, 30.00, 500.00, true, ARRAY['99213', '99214', '99215', '80053'], 'h4g9k2j1-5i3l-0g2h-4k1j-8i7g5l4k3j2i'),

('850e8400-e29b-41d4-a716-446655440003', '750e8400-e29b-41d4-a716-446655440004', '2024-01-17 09:15:00-05', 'active', true, true, 35.00, 600.00, false, ARRAY['99213', '99214', '71020', '93000'], 'h4g9k2j1-5i3l-0g2h-4k1j-8i7g5l4k3j2i');

-- Insert sample authorization requests
INSERT INTO insurance_auth_requests (id, patient_id, insurance_id, service_codes, service_description, requested_date, service_date, provider_id, diagnosis_codes, clinical_notes, status, submitted_by) VALUES
('950e8400-e29b-41d4-a716-446655440001', 'c9b4f7e6-0d8g-5b7c-9f6e-3d2b0g9f8e7d', '750e8400-e29b-41d4-a716-446655440002', ARRAY['99215'], 'Complex office visit for diabetes management', '2024-01-20 08:00:00-05', '2024-01-27', 'i5h0l3k2-6j4m-1h3i-5l2k-9j8h6m5l4k3j', ARRAY['E11.9'], 'Patient requires extensive evaluation for diabetes complications and medication adjustment.', 'pending', 'h4g9k2j1-5i3l-0g2h-4k1j-8i7g5l4k3j2i'),

('950e8400-e29b-41d4-a716-446655440002', 'd0c5g8f7-1e9h-6c8d-0g7f-4e3c1h0g9f8e', '750e8400-e29b-41d4-a716-446655440003', ARRAY['45330'], 'Flexible sigmoidoscopy for screening', '2024-01-21 10:30:00-05', '2024-02-05', 'j6i1m4l3-7k5n-2i4j-6m3l-0k9i7n6m5l4k', ARRAY['Z12.11'], 'Routine colorectal cancer screening for average-risk patient.', 'approved', 'h4g9k2j1-5i3l-0g2h-4k1j-8i7g5l4k3j2i');

-- Update approved authorization request with approval details
UPDATE insurance_auth_requests 
SET auth_number = 'AUTH20240121001', 
    approved_units = 1, 
    expiration_date = '2024-04-21',
    reviewer_notes = 'Approved for routine colorectal screening per guidelines.'
WHERE id = '950e8400-e29b-41d4-a716-446655440002';

-- Insert sample billing invoices
INSERT INTO billing_invoices (id, invoice_number, patient_id, appointment_id, service_date, due_date, status, notes) VALUES
-- John Smith's visit
('050e8400-e29b-41d4-a716-446655440001', 'INV-2024-001', 'b8a3e6d5-9c7f-4a6b-8e5d-2c1a9f8e7d6c', 'k7j2n5m4-8l6o-3j5k-7n4m-1l0j8o7n6m5l', '2024-01-26', '2024-02-26', 'sent', 'Annual physical exam with lab work'),

-- Maria Garcia's visit
('050e8400-e29b-41d4-a716-446655440002', 'INV-2024-002', 'c9b4f7e6-0d8g-5b7c-9f6e-3d2b0g9f8e7d', 'l8k3o6n5-9m7p-4k6l-8o5n-2m1k9p8o7n6m', '2024-01-25', '2024-02-25', 'paid', 'Follow-up visit for blood pressure management'),

-- Emily Davis's visit
('050e8400-e29b-41d4-a716-446655440003', 'INV-2024-003', 'e1d6h9g8-2f0i-7d9e-1h8g-5f4d2i1h0g9f', NULL, '2024-01-28', '2024-02-28', 'partial', 'Chest X-ray and consultation');

-- Insert sample billing services (line items)
INSERT INTO billing_services (id, invoice_id, code, description, quantity, unit_price, total_price, category) VALUES
-- John Smith's services
('150e8400-e29b-41d4-a716-446655440001', '050e8400-e29b-41d4-a716-446655440001', '99213', 'Office Visit - Established Patient', 1, 200.00, 200.00, 'Evaluation and Management'),
('150e8400-e29b-41d4-a716-446655440002', '050e8400-e29b-41d4-a716-446655440001', '80053', 'Comprehensive Metabolic Panel', 1, 125.00, 125.00, 'Laboratory'),
('150e8400-e29b-41d4-a716-446655440003', '050e8400-e29b-41d4-a716-446655440001', '85025', 'Complete Blood Count', 1, 75.00, 75.00, 'Laboratory'),

-- Maria Garcia's services
('150e8400-e29b-41d4-a716-446655440004', '050e8400-e29b-41d4-a716-446655440002', '99214', 'Office Visit - Established Patient (Complex)', 1, 300.00, 300.00, 'Evaluation and Management'),

-- Emily Davis's services
('150e8400-e29b-41d4-a716-446655440005', '050e8400-e29b-41d4-a716-446655440003', '99213', 'Office Visit - Established Patient', 1, 200.00, 200.00, 'Evaluation and Management'),
('150e8400-e29b-41d4-a716-446655440006', '050e8400-e29b-41d4-a716-446655440003', '71020', 'Chest X-ray', 1, 200.00, 200.00, 'Radiology');

-- Insert sample payments
INSERT INTO billing_payments (id, invoice_id, amount, payment_method, payment_date, reference_number, transaction_id, processor, status, notes) VALUES
-- John Smith's copay
('250e8400-e29b-41d4-a716-446655440001', '050e8400-e29b-41d4-a716-446655440001', 25.00, 'Credit Card', '2024-01-26 14:30:00-05', 'CC4567', 'TXN123456789', 'Stripe', 'completed', 'Copay payment at time of service'),

-- Maria Garcia's full payment
('250e8400-e29b-41d4-a716-446655440002', '050e8400-e29b-41d4-a716-446655440002', 300.00, 'Insurance', '2024-01-27 10:15:00-05', 'INS789', 'CLM987654321', 'Aetna', 'completed', 'Insurance payment - full coverage'),

-- Emily Davis's partial payment
('250e8400-e29b-41d4-a716-446655440003', '050e8400-e29b-41d4-a716-446655440003', 35.00, 'Credit Card', '2024-01-28 16:45:00-05', 'CC9876', 'TXN987654321', 'Square', 'completed', 'Copay payment');

-- Insert sample insurance claims
INSERT INTO insurance_claims (id, patient_id, invoice_id, insurance_provider, policy_number, claim_number, auth_number, submitted_date, status, claim_amount, approved_amount, notes) VALUES
-- John Smith's claim to BCBS
('350e8400-e29b-41d4-a716-446655440001', 'b8a3e6d5-9c7f-4a6b-8e5d-2c1a9f8e7d6c', '050e8400-e29b-41d4-a716-446655440001', 'Blue Cross Blue Shield', 'BCBS123456789', 'CLM20240126001', NULL, '2024-01-26 17:00:00-05', 'submitted', 375.00, 375.00, 'Annual physical with lab work - routine claim'),

-- Maria Garcia's claim to Aetna
('350e8400-e29b-41d4-a716-446655440002', 'c9b4f7e6-0d8g-5b7c-9f6e-3d2b0g9f8e7d', '050e8400-e29b-41d4-a716-446655440002', 'Aetna', 'AET987654321', 'CLM20240125002', NULL, '2024-01-25 18:30:00-05', 'paid', 270.00, 270.00, 'Follow-up visit - claim processed and paid'),

-- Emily Davis's claim to Cigna
('350e8400-e29b-41d4-a716-446655440003', 'e1d6h9g8-2f0i-7d9e-1h8g-5f4d2i1h0g9f', '050e8400-e29b-41d4-a716-446655440003', 'Cigna', 'CIGNA444333222', 'CLM20240128003', NULL, '2024-01-28 19:15:00-05', 'processing', 365.00, NULL, 'Chest X-ray and consultation - under review');

-- The invoice totals and balances will be automatically calculated by the triggers
-- Let's manually trigger the updates to ensure consistency
SELECT update_invoice_totals() FROM billing_services WHERE invoice_id IN (
    '050e8400-e29b-41d4-a716-446655440001',
    '050e8400-e29b-41d4-a716-446655440002',
    '050e8400-e29b-41d4-a716-446655440003'
);

SELECT update_invoice_payment_totals() FROM billing_payments WHERE invoice_id IN (
    '050e8400-e29b-41d4-a716-446655440001',
    '050e8400-e29b-41d4-a716-446655440002',
    '050e8400-e29b-41d4-a716-446655440003'
);

-- Add some additional medical services for comprehensive coverage
INSERT INTO medical_services (code, description, category, base_price, relative_value_units) VALUES
('99401', 'Preventive Counseling - 15 minutes', 'Preventive Care', 80.00, 0.48),
('99402', 'Preventive Counseling - 30 minutes', 'Preventive Care', 120.00, 0.72),
('99403', 'Preventive Counseling - 45 minutes', 'Preventive Care', 160.00, 0.96),
('81000', 'Urinalysis - Non-automated', 'Laboratory', 25.00, 0.18),
('81003', 'Urinalysis - Automated', 'Laboratory', 35.00, 0.25),
('82270', 'Blood Test - Fecal Occult', 'Laboratory', 20.00, 0.14),
('82465', 'Cholesterol - Total', 'Laboratory', 45.00, 0.32),
('82947', 'Glucose - Blood', 'Laboratory', 30.00, 0.21),
('83036', 'Hemoglobin A1C', 'Laboratory', 55.00, 0.39),
('84478', 'Triglycerides', 'Laboratory', 40.00, 0.28),
('86900', 'Blood Type ABO', 'Laboratory', 35.00, 0.25),
('87040', 'Blood Culture', 'Laboratory', 85.00, 0.61),
('87086', 'Urine Culture', 'Laboratory', 65.00, 0.46),
('90658', 'Influenza Vaccine', 'Preventive Care', 45.00, 0.32),
('90707', 'MMR Vaccine', 'Preventive Care', 85.00, 0.61),
('90715', 'Tdap Vaccine', 'Preventive Care', 65.00, 0.46),
('93005', 'ECG - Interpretation Only', 'Cardiology', 50.00, 0.24),
('94010', 'Spirometry', 'Pulmonology', 120.00, 0.85),
('96372', 'Injection - Subcutaneous/Intramuscular', 'Administration', 35.00, 0.17),
('99212', 'Office Visit - Established Patient (Level 2)', 'Evaluation and Management', 150.00, 1.05);

-- Create some additional insurance providers for variety
INSERT INTO insurance_providers (name, type, phone, email, website, auth_required, copay_required, coverage_details) VALUES
('Humana', 'private', '1-800-HUMANA-1', 'support@humana.com', 'https://www.humana.com', false, true, 'Medicare Advantage and commercial health plans'),
('Kaiser Permanente', 'private', '1-800-KAISER-1', 'members@kp.org', 'https://www.kaiserpermanente.org', false, true, 'Integrated healthcare delivery system'),
('Anthem', 'private', '1-800-ANTHEM-1', 'customer@anthem.com', 'https://www.anthem.com', true, true, 'Blue Cross Blue Shield affiliated health plan'),
('Molina Healthcare', 'private', '1-800-MOLINA-1', 'info@molinahealthcare.com', 'https://www.molinahealthcare.com', false, true, 'Government-sponsored healthcare programs'),
('WellCare', 'private', '1-800-WELLCARE', 'support@wellcare.com', 'https://www.wellcare.com', false, true, 'Medicare and Medicaid health plans'),
('Tricare', 'government', '1-800-TRICARE', 'info@tricare.mil', 'https://www.tricare.mil', true, false, 'Military health system');

-- Add some overdue invoices for testing
INSERT INTO billing_invoices (invoice_number, patient_id, service_date, due_date, status, notes) VALUES
('INV-2024-004', 'd0c5g8f7-1e9h-6c8d-0g7f-4e3c1h0g9f8e', '2023-12-15', '2024-01-15', 'overdue', 'Overdue consultation invoice'),
('INV-2024-005', 'f2e7i0h9-3g1j-8e0f-2i9h-6g5e3j2i1h0g', '2023-12-20', '2024-01-20', 'overdue', 'Overdue lab work invoice');

-- Add services for overdue invoices
INSERT INTO billing_services (invoice_id, code, description, quantity, unit_price, total_price, category)
SELECT i.id, '99213', 'Office Visit - Established Patient', 1, 200.00, 200.00, 'Evaluation and Management'
FROM billing_invoices i WHERE i.invoice_number = 'INV-2024-004'
UNION
SELECT i.id, '80053', 'Comprehensive Metabolic Panel', 1, 125.00, 125.00, 'Laboratory'
FROM billing_invoices i WHERE i.invoice_number = 'INV-2024-005';

-- Update some insurance policies to be expiring soon
UPDATE patient_insurance 
SET expiration_date = '2024-03-31' 
WHERE id = '750e8400-e29b-41d4-a716-446655440003';

UPDATE patient_insurance 
SET expiration_date = '2024-02-29' 
WHERE id = '750e8400-e29b-41d4-a716-446655440004';

-- Add a denied authorization request example
INSERT INTO insurance_auth_requests (patient_id, insurance_id, service_codes, service_description, requested_date, service_date, provider_id, diagnosis_codes, clinical_notes, status, denial_reason, reviewer_notes, submitted_by) VALUES
('b8a3e6d5-9c7f-4a6b-8e5d-2c1a9f8e7d6c', '750e8400-e29b-41d4-a716-446655440001', ARRAY['77067'], 'Screening Mammography', '2024-01-22 11:00:00-05', '2024-02-10', 'i5h0l3k2-6j4m-1h3i-5l2k-9j8h6m5l4k3j', ARRAY['Z12.31'], 'Routine breast cancer screening for patient with family history.', 'denied', 'Recent mammography performed within 12 months', 'Denied - screening interval not met per policy guidelines', 'h4g9k2j1-5i3l-0g2h-4k1j-8i7g5l4k3j2i');

-- Update patient insurance deductible met amounts to show variety
UPDATE patient_insurance SET deductible_met = 750.00 WHERE policy_number = 'BCBS123456789';
UPDATE patient_insurance SET deductible_met = 200.00 WHERE policy_number = 'AET987654321';
UPDATE patient_insurance SET deductible_met = 300.00 WHERE policy_number = 'CIGNA444333222';

-- Add out of pocket maximums and met amounts
UPDATE patient_insurance SET out_of_pocket_max = 5000.00, out_of_pocket_met = 1250.00 WHERE policy_number = 'BCBS123456789';
UPDATE patient_insurance SET out_of_pocket_max = 3000.00, out_of_pocket_met = 450.00 WHERE policy_number = 'AET987654321';
UPDATE patient_insurance SET out_of_pocket_max = 4000.00, out_of_pocket_met = 875.00 WHERE policy_number = 'CIGNA444333222';
UPDATE patient_insurance SET out_of_pocket_max = 6000.00, out_of_pocket_met = 2100.00 WHERE policy_number = 'UHC555666777';