-- CareBridge Sample Data - Essential seed data for development
-- This migration creates minimal sample data needed for testing

-- Insert sample patients (10 patients)
INSERT INTO patients (id, mrn, first_name, last_name, date_of_birth, gender, phone, email, address, status, hospital_id, created_by) VALUES
('11111111-1111-1111-1111-111111111111', 'MRN001001', 'John', 'Doe', '1985-03-15', 'Male', '(555) 123-4567', 'john.doe@email.com', '123 Main St, Anytown, ST 12345', 'active', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'),
('22222222-2222-2222-2222-222222222222', 'MRN001002', 'Jane', 'Smith', '1990-07-22', 'Female', '(555) 234-5678', 'jane.smith@email.com', '456 Oak Ave, Anytown, ST 12345', 'active', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'),
('33333333-3333-3333-3333-333333333333', 'MRN001003', 'Robert', 'Johnson', '1978-11-30', 'Male', '(555) 345-6789', 'robert.johnson@email.com', '789 Pine St, Anytown, ST 12345', 'active', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'),
('44444444-4444-4444-4444-444444444444', 'MRN001004', 'Maria', 'Garcia', '1995-01-08', 'Female', '(555) 456-7890', 'maria.garcia@email.com', '321 Elm Rd, Anytown, ST 12345', 'active', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111'),
('55555555-5555-5555-5555-555555555555', 'MRN001005', 'David', 'Wilson', '1982-09-12', 'Male', '(555) 567-8901', 'david.wilson@email.com', '654 Maple Dr, Anytown, ST 12345', 'active', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111');

-- Insert emergency contacts
INSERT INTO emergency_contacts (patient_id, name, phone, email, relationship, is_primary) VALUES
('11111111-1111-1111-1111-111111111111', 'Mary Doe', '(555) 111-2222', 'mary.doe@email.com', 'Spouse', true),
('22222222-2222-2222-2222-222222222222', 'Tom Smith', '(555) 222-3333', 'tom.smith@email.com', 'Spouse', true),
('33333333-3333-3333-3333-333333333333', 'Linda Johnson', '(555) 333-4444', 'linda.johnson@email.com', 'Spouse', true);

-- Insert insurance information
INSERT INTO insurance_info (patient_id, provider, policy_number, group_number, subscriber_name, subscriber_relationship, copay_amount, deductible_amount) VALUES
('11111111-1111-1111-1111-111111111111', 'Blue Cross Blue Shield', 'BCBS123456789', 'GRP001', 'John Doe', 'Self', 25.00, 1000.00),
('22222222-2222-2222-2222-222222222222', 'Aetna', 'AET987654321', 'GRP002', 'Jane Smith', 'Self', 30.00, 1500.00),
('33333333-3333-3333-3333-333333333333', 'United Healthcare', 'UHC555666777', 'GRP003', 'Robert Johnson', 'Self', 20.00, 2000.00);

-- Insert sample allergies
INSERT INTO allergies (patient_id, allergen, reaction, severity, verified_date, is_active) VALUES
('11111111-1111-1111-1111-111111111111', 'Penicillin', 'Rash and hives', 'moderate', '2023-01-15', true),
('22222222-2222-2222-2222-222222222222', 'Peanuts', 'Anaphylaxis', 'severe', '2023-02-20', true),
('33333333-3333-3333-3333-333333333333', 'Latex', 'Contact dermatitis', 'mild', '2023-03-10', true);

-- Insert sample conditions
INSERT INTO conditions (patient_id, condition_name, icd_10_code, diagnosis_date, status) VALUES
('11111111-1111-1111-1111-111111111111', 'Hypertension', 'I10', '2023-01-15', 'active'),
('22222222-2222-2222-2222-222222222222', 'Type 2 Diabetes', 'E11.9', '2022-08-20', 'active'),
('33333333-3333-3333-3333-333333333333', 'Asthma', 'J45.9', '2020-05-10', 'active');

-- Insert sample medications
INSERT INTO medications (patient_id, medication_name, strength, dosage, route, frequency, start_date, status) VALUES
('11111111-1111-1111-1111-111111111111', 'Lisinopril', '10mg', '1 tablet', 'Oral', 'Once daily', '2023-01-15', 'active'),
('22222222-2222-2222-2222-222222222222', 'Metformin', '500mg', '1 tablet', 'Oral', 'Twice daily', '2022-08-20', 'active'),
('33333333-3333-3333-3333-333333333333', 'Albuterol', '90mcg', '2 puffs', 'Inhaled', 'As needed', '2020-05-10', 'active');

-- Insert sample vitals
INSERT INTO vitals (patient_id, vital_type, value_numeric, unit, status, recorded_at) VALUES
('11111111-1111-1111-1111-111111111111', 'blood_pressure', 140.0, 'mmHg', 'abnormal', CURRENT_TIMESTAMP - INTERVAL '1 hour'),
('11111111-1111-1111-1111-111111111111', 'heart_rate', 72.0, 'bpm', 'normal', CURRENT_TIMESTAMP - INTERVAL '1 hour'),
('22222222-2222-2222-2222-222222222222', 'temperature', 98.6, '°F', 'normal', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
('22222222-2222-2222-2222-222222222222', 'weight', 165.0, 'lbs', 'normal', CURRENT_TIMESTAMP - INTERVAL '2 hours');

-- Insert sample appointments
INSERT INTO appointments (patient_id, appointment_type, appointment_date, start_time, end_time, duration_minutes, status, reason) VALUES
('11111111-1111-1111-1111-111111111111', 'Follow-up', CURRENT_DATE + INTERVAL '1 day', '14:00', '14:30', 30, 'scheduled', 'Blood pressure follow-up'),
('22222222-2222-2222-2222-222222222222', 'Annual Checkup', CURRENT_DATE + INTERVAL '7 days', '10:00', '11:00', 60, 'scheduled', 'Annual physical examination'),
('33333333-3333-3333-3333-333333333333', 'Consultation', CURRENT_DATE + INTERVAL '3 days', '15:30', '16:00', 30, 'scheduled', 'Asthma management consultation');

-- Insert sample lab orders
INSERT INTO lab_orders (order_number, patient_id, priority, status, notes) VALUES
('LAB240001', '11111111-1111-1111-1111-111111111111', 'routine', 'pending', 'Routine blood work for hypertension monitoring'),
('LAB240002', '22222222-2222-2222-2222-222222222222', 'urgent', 'completed', 'HbA1c for diabetes management');

-- Insert sample lab tests
INSERT INTO lab_tests (lab_order_id, test_code, test_name, category, status, result_value, result_unit, abnormal_flag) VALUES
((SELECT id FROM lab_orders WHERE order_number = 'LAB240002'), 'HBA1C', 'Hemoglobin A1c', 'Chemistry', 'completed', '7.2', '%', 'high');

-- Insert sample prescriptions
INSERT INTO prescriptions (patient_id, medication_name, strength, dosage, route, frequency, duration, quantity, refills, status) VALUES
('11111111-1111-1111-1111-111111111111', 'Lisinopril', '10mg', '1 tablet', 'Oral', 'Once daily', '90 days', 90, 3, 'active'),
('22222222-2222-2222-2222-222222222222', 'Metformin', '500mg', '1 tablet', 'Oral', 'Twice daily', '90 days', 180, 5, 'active');

-- Insert sample invoices
INSERT INTO invoices (invoice_number, patient_id, service_date, due_date, total_amount, balance_amount, status) VALUES
('INV240001', '11111111-1111-1111-1111-111111111111', CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE + INTERVAL '23 days', 150.00, 150.00, 'sent'),
('INV240002', '22222222-2222-2222-2222-222222222222', CURRENT_DATE - INTERVAL '14 days', CURRENT_DATE + INTERVAL '16 days', 250.00, 0.00, 'paid');

-- Insert sample invoice items
INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, total_price, category) VALUES
((SELECT id FROM invoices WHERE invoice_number = 'INV240001'), 'Office Visit - Follow-up', 1, 150.00, 150.00, 'Office Visit'),
((SELECT id FROM invoices WHERE invoice_number = 'INV240002'), 'Annual Physical Exam', 1, 200.00, 200.00, 'Office Visit'),
((SELECT id FROM invoices WHERE invoice_number = 'INV240002'), 'Lab Work - Basic Metabolic Panel', 1, 50.00, 50.00, 'Laboratory');

-- Insert sample payment for paid invoice
INSERT INTO payments (invoice_id, amount, payment_method, reference_number) VALUES
((SELECT id FROM invoices WHERE invoice_number = 'INV240002'), 250.00, 'Credit Card', 'CC123456789');