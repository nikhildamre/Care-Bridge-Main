-- Migration for Receptionist Module
-- Appointments and Patient Check-in System

-- Drop existing tables if they exist (for development)
DROP TABLE IF EXISTS patient_check_ins CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;

-- Appointments table
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receptionist_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    reason TEXT NOT NULL,
    notes TEXT,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    duration INTEGER NOT NULL DEFAULT 30, -- in minutes
    status VARCHAR(50) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'checked-in', 'in-progress', 'completed', 'cancelled', 'no-show')),
    insurance_verified BOOLEAN DEFAULT FALSE,
    copay DECIMAL(10,2),
    reminder_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Patient check-ins table
CREATE TABLE patient_check_ins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    check_in_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    insurance_verified BOOLEAN DEFAULT FALSE,
    copay_amount DECIMAL(10,2),
    copay_paid BOOLEAN DEFAULT FALSE,
    forms_completed BOOLEAN DEFAULT FALSE,
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(20),
    notes TEXT,
    checked_in_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor_id ON appointments(doctor_id);
CREATE INDEX idx_appointments_start_time ON appointments(start_time);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_date ON appointments(DATE(start_time));
CREATE INDEX idx_patient_check_ins_appointment_id ON patient_check_ins(appointment_id);
CREATE INDEX idx_patient_check_ins_check_in_time ON patient_check_ins(check_in_time);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at for appointments
CREATE TRIGGER update_appointments_updated_at 
    BEFORE UPDATE ON appointments 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Function to prevent appointment conflicts
CREATE OR REPLACE FUNCTION check_appointment_conflicts()
RETURNS TRIGGER AS $$
BEGIN
    -- Check for overlapping appointments for the same doctor
    IF EXISTS (
        SELECT 1 FROM appointments 
        WHERE doctor_id = NEW.doctor_id 
        AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::UUID)
        AND status NOT IN ('cancelled', 'no-show')
        AND (
            (NEW.start_time >= start_time AND NEW.start_time < end_time) OR
            (NEW.end_time > start_time AND NEW.end_time <= end_time) OR
            (NEW.start_time <= start_time AND NEW.end_time >= end_time)
        )
    ) THEN
        RAISE EXCEPTION 'Appointment conflicts with existing appointment for this doctor';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to check for appointment conflicts
CREATE TRIGGER check_appointment_conflicts_trigger
    BEFORE INSERT OR UPDATE ON appointments
    FOR EACH ROW
    EXECUTE FUNCTION check_appointment_conflicts();

-- Row Level Security (RLS) policies
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_check_ins ENABLE ROW LEVEL SECURITY;

-- Policies for appointments table
CREATE POLICY "Users can view appointments they are involved in" ON appointments
    FOR SELECT USING (
        auth.uid() = patient_id OR 
        auth.uid() = doctor_id OR 
        auth.uid() = receptionist_id OR
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id IN ('admin', 'receptionist'))
    );

CREATE POLICY "Receptionists and admins can manage appointments" ON appointments
    FOR ALL USING (
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id IN ('admin', 'receptionist'))
    );

CREATE POLICY "Doctors can view and update their appointments" ON appointments
    FOR ALL USING (
        auth.uid() = doctor_id OR
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id IN ('admin', 'receptionist'))
    );

-- Policies for patient_check_ins table
CREATE POLICY "Staff can view check-ins" ON patient_check_ins
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id IN ('admin', 'receptionist', 'nurse', 'doctor'))
    );

CREATE POLICY "Receptionists and nurses can manage check-ins" ON patient_check_ins
    FOR ALL USING (
        EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role_id IN ('admin', 'receptionist', 'nurse'))
    );

-- Views for easier querying
CREATE OR REPLACE VIEW appointment_details AS
SELECT 
    a.*,
    p.first_name || ' ' || p.last_name AS patient_name,
    p.phone AS patient_phone,
    p.email AS patient_email,
    p.date_of_birth AS patient_dob,
    p.insurance_provider,
    p.insurance_number,
    d.first_name || ' ' || d.last_name AS doctor_name,
    d.specialization AS doctor_specialization,
    r.first_name || ' ' || r.last_name AS receptionist_name,
    ci.check_in_time,
    ci.copay_paid,
    ci.forms_completed AS check_in_forms_completed
FROM appointments a
LEFT JOIN patients p ON a.patient_id = p.id
LEFT JOIN users d ON a.doctor_id = d.id
LEFT JOIN users r ON a.receptionist_id = r.id
LEFT JOIN patient_check_ins ci ON a.id = ci.appointment_id;

-- View for dashboard statistics
CREATE OR REPLACE VIEW daily_appointment_stats AS
SELECT 
    DATE(start_time) as appointment_date,
    COUNT(*) as total_appointments,
    COUNT(*) FILTER (WHERE status IN ('scheduled', 'confirmed')) as scheduled_appointments,
    COUNT(*) FILTER (WHERE status = 'checked-in') as checked_in_patients,
    COUNT(*) FILTER (WHERE status = 'completed') as completed_appointments,
    COUNT(*) FILTER (WHERE status = 'cancelled') as cancelled_appointments,
    COUNT(*) FILTER (WHERE status = 'no-show') as no_show_appointments,
    COALESCE(SUM(copay) FILTER (WHERE status = 'completed'), 0) as total_revenue,
    COUNT(*) FILTER (WHERE NOT insurance_verified) as insurance_verification_needed
FROM appointments
GROUP BY DATE(start_time)
ORDER BY appointment_date DESC;

-- Function to get appointment conflicts
CREATE OR REPLACE FUNCTION get_appointment_conflicts(
    doctor_uuid UUID,
    start_timestamp TIMESTAMP WITH TIME ZONE,
    end_timestamp TIMESTAMP WITH TIME ZONE,
    exclude_appointment_id UUID DEFAULT NULL
)
RETURNS TABLE (
    appointment_id UUID,
    patient_name TEXT,
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    title VARCHAR(255)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        a.id,
        p.first_name || ' ' || p.last_name,
        a.start_time,
        a.end_time,
        a.title
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    WHERE a.doctor_id = doctor_uuid
    AND a.status NOT IN ('cancelled', 'no-show')
    AND (exclude_appointment_id IS NULL OR a.id != exclude_appointment_id)
    AND (
        (start_timestamp >= a.start_time AND start_timestamp < a.end_time) OR
        (end_timestamp > a.start_time AND end_timestamp <= a.end_time) OR
        (start_timestamp <= a.start_time AND end_timestamp >= a.end_time)
    );
END;
$$ LANGUAGE plpgsql;

-- Function to calculate wait times
CREATE OR REPLACE FUNCTION calculate_average_wait_time(target_date DATE DEFAULT CURRENT_DATE)
RETURNS INTERVAL AS $$
DECLARE
    avg_wait INTERVAL;
BEGIN
    SELECT AVG(
        CASE 
            WHEN ci.check_in_time < a.start_time THEN a.start_time - ci.check_in_time
            ELSE INTERVAL '0'
        END
    ) INTO avg_wait
    FROM patient_check_ins ci
    JOIN appointments a ON ci.appointment_id = a.id
    WHERE DATE(ci.check_in_time) = target_date;
    
    RETURN COALESCE(avg_wait, INTERVAL '0');
END;
$$ LANGUAGE plpgsql;

-- Insert some sample data for testing
INSERT INTO appointments (
    patient_id, 
    doctor_id, 
    receptionist_id, 
    title, 
    reason, 
    start_time, 
    end_time, 
    duration, 
    status,
    insurance_verified,
    copay,
    reminder_sent
) VALUES 
-- Today's appointments
(
    (SELECT id FROM patients LIMIT 1),
    (SELECT id FROM users WHERE role_id = 'doctor' LIMIT 1),
    (SELECT id FROM users WHERE role_id = 'receptionist' LIMIT 1),
    'Annual Checkup',
    'Annual physical examination',
    CURRENT_DATE + INTERVAL '9 hours',
    CURRENT_DATE + INTERVAL '9.5 hours',
    30,
    'confirmed',
    true,
    25.00,
    true
),
(
    (SELECT id FROM patients ORDER BY created_at DESC LIMIT 1 OFFSET 1),
    (SELECT id FROM users WHERE role_id = 'doctor' ORDER BY created_at DESC LIMIT 1),
    (SELECT id FROM users WHERE role_id = 'receptionist' LIMIT 1),
    'Follow-up Visit',
    'Blood pressure check',
    CURRENT_DATE + INTERVAL '10.5 hours',
    CURRENT_DATE + INTERVAL '10.75 hours',
    15,
    'scheduled',
    true,
    15.00,
    false
),
-- Tomorrow's appointments
(
    (SELECT id FROM patients LIMIT 1),
    (SELECT id FROM users WHERE role_id = 'doctor' ORDER BY created_at DESC LIMIT 1),
    (SELECT id FROM users WHERE role_id = 'receptionist' LIMIT 1),
    'Consultation',
    'Initial consultation for anxiety management',
    CURRENT_DATE + INTERVAL '1 day' + INTERVAL '11 hours',
    CURRENT_DATE + INTERVAL '1 day' + INTERVAL '11.5 hours',
    30,
    'scheduled',
    false,
    null,
    false
);

-- Grant necessary permissions
GRANT ALL ON appointments TO authenticated;
GRANT ALL ON patient_check_ins TO authenticated;
GRANT SELECT ON appointment_details TO authenticated;
GRANT SELECT ON daily_appointment_stats TO authenticated;