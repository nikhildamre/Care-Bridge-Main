-- Lab Equipment Management Schema
-- This migration adds comprehensive lab equipment tracking

-- Create lab equipment table
CREATE TABLE IF NOT EXISTS lab_equipment (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    equipment_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    manufacturer VARCHAR(255),
    model VARCHAR(255),
    serial_number VARCHAR(255),
    type VARCHAR(100) NOT NULL, -- analyzer, centrifuge, microscope, incubator, etc.
    status VARCHAR(50) NOT NULL DEFAULT 'operational', -- operational, maintenance, broken, decommissioned
    location VARCHAR(255),
    installation_date DATE,
    last_maintenance DATE,
    next_maintenance DATE,
    warranty_expiration DATE,
    calibration_due DATE,
    notes TEXT,
    specifications JSONB, -- Technical specifications
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES user_profiles(id),
    updated_by UUID REFERENCES user_profiles(id)
);

-- Create lab equipment maintenance log
CREATE TABLE IF NOT EXISTS lab_equipment_maintenance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    equipment_id UUID REFERENCES lab_equipment(id) ON DELETE CASCADE,
    maintenance_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    maintenance_type VARCHAR(100) NOT NULL, -- routine, repair, calibration, inspection
    performed_by UUID REFERENCES user_profiles(id),
    description TEXT NOT NULL,
    cost DECIMAL(10,2),
    parts_replaced TEXT[],
    next_maintenance_due DATE,
    status VARCHAR(50) DEFAULT 'completed', -- scheduled, in_progress, completed, cancelled
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create lab quality control table
CREATE TABLE IF NOT EXISTS lab_quality_control (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    equipment_id UUID REFERENCES lab_equipment(id),
    control_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    control_type VARCHAR(100) NOT NULL, -- daily_qc, monthly_qc, proficiency_test
    test_name VARCHAR(255) NOT NULL,
    expected_value DECIMAL(10,4),
    actual_value DECIMAL(10,4),
    unit VARCHAR(50),
    acceptable_range VARCHAR(100),
    status VARCHAR(50) NOT NULL, -- pass, fail, out_of_range
    performed_by UUID REFERENCES user_profiles(id),
    comments TEXT,
    corrective_action TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create lab test templates table
CREATE TABLE IF NOT EXISTS lab_test_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    test_code VARCHAR(50) UNIQUE NOT NULL,
    test_name VARCHAR(255) NOT NULL,
    category VARCHAR(100), -- chemistry, hematology, microbiology, etc.
    specimen_type VARCHAR(100), -- blood, urine, tissue, etc.
    collection_instructions TEXT,
    processing_instructions TEXT,
    turnaround_time_hours INTEGER,
    reference_ranges JSONB, -- Age/gender specific ranges
    critical_values JSONB,
    equipment_required UUID[] REFERENCES lab_equipment(id),
    cpt_codes VARCHAR(50)[],
    loinc_code VARCHAR(50),
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Update lab_orders to reference test templates
ALTER TABLE lab_orders 
ADD COLUMN IF NOT EXISTS test_template_ids UUID[] REFERENCES lab_test_templates(id),
ADD COLUMN IF NOT EXISTS equipment_used UUID[] REFERENCES lab_equipment(id);

-- Update lab_results to include more detailed information
ALTER TABLE lab_results 
ADD COLUMN IF NOT EXISTS test_template_id UUID REFERENCES lab_test_templates(id),
ADD COLUMN IF NOT EXISTS equipment_used UUID REFERENCES lab_equipment(id),
ADD COLUMN IF NOT EXISTS quality_control_id UUID REFERENCES lab_quality_control(id),
ADD COLUMN IF NOT EXISTS verification_required BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS verified_by UUID REFERENCES user_profiles(id),
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP WITH TIME ZONE;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_lab_equipment_status ON lab_equipment(status);
CREATE INDEX IF NOT EXISTS idx_lab_equipment_type ON lab_equipment(type);
CREATE INDEX IF NOT EXISTS idx_lab_equipment_next_maintenance ON lab_equipment(next_maintenance);
CREATE INDEX IF NOT EXISTS idx_lab_maintenance_equipment ON lab_equipment_maintenance(equipment_id);
CREATE INDEX IF NOT EXISTS idx_lab_maintenance_date ON lab_equipment_maintenance(maintenance_date);
CREATE INDEX IF NOT EXISTS idx_lab_qc_equipment ON lab_quality_control(equipment_id);
CREATE INDEX IF NOT EXISTS idx_lab_qc_date ON lab_quality_control(control_date);
CREATE INDEX IF NOT EXISTS idx_lab_test_templates_code ON lab_test_templates(test_code);
CREATE INDEX IF NOT EXISTS idx_lab_test_templates_category ON lab_test_templates(category);

-- Insert sample lab equipment
INSERT INTO lab_equipment (equipment_id, name, manufacturer, model, type, status, location, installation_date, next_maintenance, specifications) VALUES
('EQ001', 'Chemistry Analyzer', 'Abbott', 'Architect c4000', 'analyzer', 'operational', 'Lab Room 1', '2023-01-15', '2024-03-15', '{"tests_per_hour": 400, "sample_volume": "2-35uL", "reagent_positions": 25}'),
('EQ002', 'Hematology Analyzer', 'Sysmex', 'XN-1000', 'analyzer', 'operational', 'Lab Room 1', '2023-02-01', '2024-04-01', '{"throughput": "100 samples/hour", "parameters": 23, "sample_volume": "175uL"}'),
('EQ003', 'Centrifuge', 'Eppendorf', '5810R', 'centrifuge', 'operational', 'Lab Room 2', '2023-03-10', '2024-05-10', '{"max_speed": "14000 rpm", "capacity": "4x250mL", "temperature_range": "-20 to 40°C"}'),
('EQ004', 'Microscope', 'Olympus', 'CX23', 'microscope', 'operational', 'Lab Room 3', '2023-04-05', '2024-06-05', '{"magnification": "40x-1000x", "illumination": "LED", "objectives": 4}'),
('EQ005', 'Incubator', 'Thermo Fisher', 'Heratherm', 'incubator', 'maintenance', 'Lab Room 3', '2023-05-20', '2024-01-20', '{"temperature_range": "5-100°C", "capacity": "108L", "uniformity": "±0.5°C"}');

-- Insert sample test templates
INSERT INTO lab_test_templates (test_code, test_name, category, specimen_type, collection_instructions, turnaround_time_hours, reference_ranges, critical_values, cpt_codes, loinc_code) VALUES
('CBC', 'Complete Blood Count', 'hematology', 'blood', 'Collect in EDTA tube', 2, 
 '{"WBC": {"adult": "4.0-11.0 K/uL"}, "RBC": {"male": "4.5-5.9 M/uL", "female": "4.1-5.1 M/uL"}, "Hemoglobin": {"male": "14.0-17.5 g/dL", "female": "12.3-15.3 g/dL"}}',
 '{"WBC": {"low": "<2.0", "high": ">30.0"}, "Hemoglobin": {"low": "<7.0", "high": ">20.0"}}',
 '["85025"]', '57021-8'),
 
('CMP', 'Comprehensive Metabolic Panel', 'chemistry', 'blood', 'Collect in SST tube, fasting preferred', 4,
 '{"Glucose": {"fasting": "65-99 mg/dL", "random": "70-140 mg/dL"}, "BUN": {"adult": "6-24 mg/dL"}, "Creatinine": {"male": "0.74-1.35 mg/dL", "female": "0.59-1.04 mg/dL"}}',
 '{"Glucose": {"low": "<40", "high": ">500"}, "Potassium": {"low": "<2.5", "high": ">6.5"}, "Creatinine": {"high": ">4.0"}}',
 '["80053"]', '24323-8'),
 
('UA', 'Urinalysis', 'chemistry', 'urine', 'Clean catch midstream urine', 1,
 '{"Protein": "negative to trace", "Glucose": "negative", "Ketones": "negative", "Blood": "negative"}',
 '{"WBC": {"high": ">50/hpf"}, "RBC": {"high": ">25/hpf"}}',
 '["81001"]', '5792-7'),
 
('LIPID', 'Lipid Panel', 'chemistry', 'blood', 'Fasting 9-12 hours required', 4,
 '{"Total_Cholesterol": "<200 mg/dL", "LDL": "<100 mg/dL", "HDL": {"male": ">40 mg/dL", "female": ">50 mg/dL"}, "Triglycerides": "<150 mg/dL"}',
 '{"Total_Cholesterol": {"high": ">400"}, "Triglycerides": {"high": ">1000"}}',
 '["80061"]', '57698-3');

-- Insert sample quality control data
INSERT INTO lab_quality_control (equipment_id, control_type, test_name, expected_value, actual_value, unit, status, performed_by, comments) VALUES
((SELECT id FROM lab_equipment WHERE equipment_id = 'EQ001'), 'daily_qc', 'Glucose Control Level 1', 85.0, 84.5, 'mg/dL', 'pass', (SELECT id FROM user_profiles WHERE email = 'lab@carebridge.com'), 'Within acceptable range'),
((SELECT id FROM lab_equipment WHERE equipment_id = 'EQ001'), 'daily_qc', 'Glucose Control Level 2', 250.0, 248.2, 'mg/dL', 'pass', (SELECT id FROM user_profiles WHERE email = 'lab@carebridge.com'), 'Within acceptable range'),
((SELECT id FROM lab_equipment WHERE equipment_id = 'EQ002'), 'daily_qc', 'WBC Control', 7.5, 7.8, 'K/uL', 'pass', (SELECT id FROM user_profiles WHERE email = 'lab@carebridge.com'), 'Normal control values');

-- Insert sample maintenance records
INSERT INTO lab_equipment_maintenance (equipment_id, maintenance_type, performed_by, description, next_maintenance_due) VALUES
((SELECT id FROM lab_equipment WHERE equipment_id = 'EQ001'), 'routine', (SELECT id FROM user_profiles WHERE email = 'lab@carebridge.com'), 'Monthly preventive maintenance - cleaned optics, calibrated, QC passed', '2024-02-15'),
((SELECT id FROM lab_equipment WHERE equipment_id = 'EQ002'), 'calibration', (SELECT id FROM user_profiles WHERE email = 'lab@carebridge.com'), 'Quarterly calibration performed with certified reference materials', '2024-04-01'),
((SELECT id FROM lab_equipment WHERE equipment_id = 'EQ005'), 'repair', (SELECT id FROM user_profiles WHERE email = 'lab@carebridge.com'), 'Temperature controller replaced, calibration verified', '2024-03-20');

-- Enable Row Level Security
ALTER TABLE lab_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_equipment_maintenance ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_quality_control ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_test_templates ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for lab equipment (lab techs and admins can manage)
CREATE POLICY "Lab equipment viewable by lab staff" ON lab_equipment
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() 
            AND role_id IN ('admin', 'lab_tech', 'doctor')
        )
    );

CREATE POLICY "Lab equipment manageable by lab staff" ON lab_equipment
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() 
            AND role_id IN ('admin', 'lab_tech')
        )
    );

-- Create RLS policies for maintenance records
CREATE POLICY "Maintenance records viewable by lab staff" ON lab_equipment_maintenance
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() 
            AND role_id IN ('admin', 'lab_tech')
        )
    );

CREATE POLICY "Maintenance records manageable by lab staff" ON lab_equipment_maintenance
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() 
            AND role_id IN ('admin', 'lab_tech')
        )
    );

-- Create RLS policies for quality control
CREATE POLICY "QC records viewable by lab staff" ON lab_quality_control
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() 
            AND role_id IN ('admin', 'lab_tech', 'doctor')
        )
    );

CREATE POLICY "QC records manageable by lab staff" ON lab_quality_control
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() 
            AND role_id IN ('admin', 'lab_tech')
        )
    );

-- Create RLS policies for test templates
CREATE POLICY "Test templates viewable by staff" ON lab_test_templates
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() 
            AND role_id IN ('admin', 'lab_tech', 'doctor', 'nurse')
        )
    );

CREATE POLICY "Test templates manageable by admins and lab supervisors" ON lab_test_templates
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM user_profiles 
            WHERE id = auth.uid() 
            AND role_id IN ('admin', 'lab_tech')
        )
    );

-- Create triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_lab_equipment_updated_at BEFORE UPDATE ON lab_equipment
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lab_test_templates_updated_at BEFORE UPDATE ON lab_test_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE lab_equipment IS 'Laboratory equipment inventory and tracking';
COMMENT ON TABLE lab_equipment_maintenance IS 'Maintenance history and schedules for lab equipment';
COMMENT ON TABLE lab_quality_control IS 'Quality control testing results and compliance tracking';
COMMENT ON TABLE lab_test_templates IS 'Standardized test definitions with reference ranges and protocols';