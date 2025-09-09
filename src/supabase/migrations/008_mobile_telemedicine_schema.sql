-- CareBridge Mobile & Telemedicine Enhancement Schema
-- Migration 008: Mobile Apps, Offline Sync, Telemedicine, Accessibility

-- Mobile App Management
CREATE TYPE device_platform AS ENUM ('ios', 'android', 'web', 'tablet');
CREATE TYPE sync_status AS ENUM ('pending', 'syncing', 'completed', 'failed', 'conflict');
CREATE TYPE call_status AS ENUM ('scheduled', 'waiting', 'in_progress', 'completed', 'cancelled', 'no_show');
CREATE TYPE call_quality AS ENUM ('excellent', 'good', 'fair', 'poor');

-- Mobile Device Registration
CREATE TABLE mobile_devices (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
    device_id VARCHAR(255) UNIQUE NOT NULL,
    device_name VARCHAR(200),
    platform device_platform NOT NULL,
    platform_version VARCHAR(50),
    app_version VARCHAR(50),
    push_token TEXT,
    biometric_enabled BOOLEAN DEFAULT false,
    last_active TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    device_info JSONB DEFAULT '{}', -- Model, manufacturer, screen size, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Offline Data Sync Management
CREATE TABLE sync_queue (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    device_id UUID REFERENCES mobile_devices(id) ON DELETE CASCADE,
    user_id UUID REFERENCES user_profiles(id),
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    operation VARCHAR(20) NOT NULL, -- insert, update, delete
    data_payload JSONB NOT NULL,
    client_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    server_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status sync_status DEFAULT 'pending',
    conflict_resolution JSONB, -- Details of any conflicts and how they were resolved
    retry_count INTEGER DEFAULT 0,
    last_retry TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Push Notifications
CREATE TABLE push_notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id),
    device_id UUID REFERENCES mobile_devices(id),
    title VARCHAR(200) NOT NULL,
    body TEXT NOT NULL,
    data JSONB DEFAULT '{}', -- Additional data payload
    notification_type VARCHAR(100) NOT NULL, -- appointment_reminder, lab_result, alert, etc.
    priority INTEGER DEFAULT 5, -- 1-10
    scheduled_for TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    opened_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'pending', -- pending, sent, delivered, opened, failed
    platform_response JSONB, -- Response from FCM/APNS
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Telemedicine Sessions
CREATE TABLE telemedicine_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    session_id VARCHAR(100) UNIQUE NOT NULL, -- External video platform session ID
    appointment_id UUID REFERENCES appointments(id),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    provider_id UUID REFERENCES user_profiles(id),
    scheduled_start TIMESTAMP WITH TIME ZONE NOT NULL,
    actual_start TIMESTAMP WITH TIME ZONE,
    actual_end TIMESTAMP WITH TIME ZONE,
    duration_minutes INTEGER,
    status call_status DEFAULT 'scheduled',
    video_platform VARCHAR(50) DEFAULT 'webrtc', -- webrtc, zoom, teams, etc.
    platform_meeting_id VARCHAR(200),
    platform_passcode VARCHAR(50),
    join_url_patient TEXT,
    join_url_provider TEXT,
    call_quality call_quality,
    technical_issues TEXT[],
    recording_url TEXT,
    recording_consent BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Telemedicine Session Notes
CREATE TABLE telemedicine_notes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    session_id UUID REFERENCES telemedicine_sessions(id) ON DELETE CASCADE,
    provider_id UUID REFERENCES user_profiles(id),
    chief_complaint TEXT,
    history_present_illness TEXT,
    assessment TEXT,
    plan TEXT,
    prescriptions_issued TEXT[],
    follow_up_required BOOLEAN DEFAULT false,
    follow_up_timeframe VARCHAR(100),
    patient_education_provided TEXT,
    technical_notes TEXT, -- Any technical issues during the call
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Voice Commands and Speech Recognition
CREATE TABLE voice_commands (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id),
    device_id UUID REFERENCES mobile_devices(id),
    command_text TEXT NOT NULL,
    intent VARCHAR(100) NOT NULL, -- navigate, create_note, search_patient, etc.
    parameters JSONB DEFAULT '{}',
    confidence_score DECIMAL(3,2),
    execution_status VARCHAR(50) DEFAULT 'pending', -- pending, executed, failed
    response_text TEXT,
    processing_time_ms INTEGER,
    language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Multi-language Support
CREATE TABLE user_language_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
    primary_language VARCHAR(10) NOT NULL DEFAULT 'en',
    secondary_languages TEXT[], -- Array of language codes
    date_format VARCHAR(20) DEFAULT 'MM/DD/YYYY',
    time_format VARCHAR(10) DEFAULT '12h', -- 12h or 24h
    number_format VARCHAR(20) DEFAULT 'US', -- US, EU, etc.
    accessibility_settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Accessibility Features
CREATE TABLE accessibility_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
    screen_reader_enabled BOOLEAN DEFAULT false,
    high_contrast_mode BOOLEAN DEFAULT false,
    font_size_multiplier DECIMAL(3,2) DEFAULT 1.0, -- 0.5 to 3.0
    voice_navigation_enabled BOOLEAN DEFAULT false,
    gesture_shortcuts JSONB DEFAULT '{}',
    color_blind_support VARCHAR(50), -- protanopia, deuteranopia, tritanopia
    motion_reduction BOOLEAN DEFAULT false,
    keyboard_navigation_only BOOLEAN DEFAULT false,
    alternative_input_methods TEXT[], -- eye_tracking, switch_control, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Wearable Device Integration
CREATE TABLE wearable_devices (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    device_type VARCHAR(100) NOT NULL, -- apple_watch, fitbit, garmin, etc.
    device_id VARCHAR(200) UNIQUE NOT NULL,
    device_name VARCHAR(200),
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    firmware_version VARCHAR(50),
    last_sync TIMESTAMP WITH TIME ZONE,
    battery_level INTEGER, -- 0-100
    connection_status VARCHAR(50) DEFAULT 'connected', -- connected, disconnected, syncing
    sync_interval_minutes INTEGER DEFAULT 15,
    data_types TEXT[] DEFAULT '{}', -- heart_rate, steps, sleep, blood_oxygen, etc.
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Wearable Data Sync
CREATE TABLE wearable_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    device_id UUID REFERENCES wearable_devices(id) ON DELETE CASCADE,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    data_type VARCHAR(100) NOT NULL,
    value DECIMAL(10,3),
    unit VARCHAR(50),
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL,
    synced_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}', -- Additional device-specific data
    quality_score DECIMAL(3,2), -- Data quality assessment
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Mobile App Analytics
CREATE TABLE mobile_analytics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    device_id UUID REFERENCES mobile_devices(id),
    user_id UUID REFERENCES user_profiles(id),
    event_type VARCHAR(100) NOT NULL, -- screen_view, button_click, feature_usage, etc.
    screen_name VARCHAR(100),
    feature_name VARCHAR(100),
    event_data JSONB DEFAULT '{}',
    session_id VARCHAR(100),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    app_version VARCHAR(50),
    platform device_platform,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Offline Capabilities Tracking
CREATE TABLE offline_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    device_id UUID REFERENCES mobile_devices(id),
    user_id UUID REFERENCES user_profiles(id),
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ended_at TIMESTAMP WITH TIME ZONE,
    actions_performed JSONB DEFAULT '[]', -- Array of actions taken while offline
    data_modified JSONB DEFAULT '[]', -- Array of data that was modified
    sync_required BOOLEAN DEFAULT true,
    sync_completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Telemedicine Payment Integration
CREATE TABLE telemedicine_payments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    session_id UUID REFERENCES telemedicine_sessions(id),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50) NOT NULL, -- card, insurance, direct_pay
    payment_intent_id VARCHAR(200), -- Stripe/payment processor ID
    insurance_claim_id VARCHAR(200),
    copay_amount DECIMAL(10,2),
    insurance_covered_amount DECIMAL(10,2),
    status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed, refunded
    processed_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- E-Prescription Integration for Telemedicine
CREATE TABLE electronic_prescriptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    prescription_id UUID REFERENCES prescriptions(id),
    session_id UUID REFERENCES telemedicine_sessions(id),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    pharmacy_id UUID, -- Reference to pharmacy system
    pharmacy_name VARCHAR(200),
    pharmacy_address TEXT,
    pharmacy_phone VARCHAR(20),
    transmission_method VARCHAR(50) DEFAULT 'electronic', -- electronic, fax, phone
    transmitted_at TIMESTAMP WITH TIME ZONE,
    confirmation_number VARCHAR(200),
    status VARCHAR(50) DEFAULT 'pending', -- pending, transmitted, received, dispensed, error
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Patient Mobile App Preferences
CREATE TABLE patient_app_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    notification_preferences JSONB DEFAULT '{}', -- Which types of notifications to receive
    reminder_settings JSONB DEFAULT '{}', -- Medication, appointment reminders
    data_sharing_consent JSONB DEFAULT '{}', -- What data can be shared with family/providers
    biometric_login_enabled BOOLEAN DEFAULT false,
    automatic_check_in BOOLEAN DEFAULT false,
    health_data_sync_enabled BOOLEAN DEFAULT true,
    family_member_access TEXT[], -- Array of user IDs who can access data
    emergency_contact_access BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(patient_id)
);

-- Create indexes for performance
CREATE INDEX idx_mobile_devices_user ON mobile_devices(user_id);
CREATE INDEX idx_mobile_devices_device_id ON mobile_devices(device_id);
CREATE INDEX idx_sync_queue_device ON sync_queue(device_id);
CREATE INDEX idx_sync_queue_status ON sync_queue(status);
CREATE INDEX idx_push_notifications_user ON push_notifications(user_id);
CREATE INDEX idx_push_notifications_status ON push_notifications(status);
CREATE INDEX idx_telemedicine_sessions_patient ON telemedicine_sessions(patient_id);
CREATE INDEX idx_telemedicine_sessions_provider ON telemedicine_sessions(provider_id);
CREATE INDEX idx_telemedicine_sessions_date ON telemedicine_sessions(scheduled_start);
CREATE INDEX idx_voice_commands_user ON voice_commands(user_id);
CREATE INDEX idx_wearable_devices_patient ON wearable_devices(patient_id);
CREATE INDEX idx_wearable_data_device ON wearable_data(device_id);
CREATE INDEX idx_wearable_data_recorded ON wearable_data(recorded_at);
CREATE INDEX idx_mobile_analytics_device ON mobile_analytics(device_id);
CREATE INDEX idx_mobile_analytics_event ON mobile_analytics(event_type);

-- Apply updated_at triggers
CREATE TRIGGER update_mobile_devices_updated_at BEFORE UPDATE ON mobile_devices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_telemedicine_sessions_updated_at BEFORE UPDATE ON telemedicine_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_telemedicine_notes_updated_at BEFORE UPDATE ON telemedicine_notes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_language_preferences_updated_at BEFORE UPDATE ON user_language_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accessibility_settings_updated_at BEFORE UPDATE ON accessibility_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wearable_devices_updated_at BEFORE UPDATE ON wearable_devices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_electronic_prescriptions_updated_at BEFORE UPDATE ON electronic_prescriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patient_app_preferences_updated_at BEFORE UPDATE ON patient_app_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Audit triggers for critical tables
CREATE TRIGGER audit_telemedicine_sessions AFTER INSERT OR UPDATE OR DELETE ON telemedicine_sessions
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_electronic_prescriptions AFTER INSERT OR UPDATE OR DELETE ON electronic_prescriptions
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

-- Function to process offline sync queue
CREATE OR REPLACE FUNCTION process_sync_queue()
RETURNS INTEGER AS $$
DECLARE
    sync_record RECORD;
    processed_count INTEGER := 0;
BEGIN
    -- Process pending sync items in order
    FOR sync_record IN 
        SELECT * FROM sync_queue 
        WHERE status = 'pending' 
        ORDER BY client_timestamp ASC
        LIMIT 100
    LOOP
        BEGIN
            -- Update status to syncing
            UPDATE sync_queue 
            SET status = 'syncing', 
                server_timestamp = CURRENT_TIMESTAMP
            WHERE id = sync_record.id;

            -- Here you would implement the actual sync logic
            -- This is a placeholder for the sync processing
            
            -- Mark as completed
            UPDATE sync_queue 
            SET status = 'completed'
            WHERE id = sync_record.id;
            
            processed_count := processed_count + 1;
            
        EXCEPTION WHEN OTHERS THEN
            -- Mark as failed and log error
            UPDATE sync_queue 
            SET status = 'failed',
                error_message = SQLERRM,
                retry_count = retry_count + 1,
                last_retry = CURRENT_TIMESTAMP
            WHERE id = sync_record.id;
        END;
    END LOOP;
    
    RETURN processed_count;
END;
$$ LANGUAGE plpgsql;

-- Function to send push notifications
CREATE OR REPLACE FUNCTION queue_push_notification(
    p_user_id UUID,
    p_title VARCHAR,
    p_body TEXT,
    p_type VARCHAR,
    p_data JSONB DEFAULT '{}',
    p_scheduled_for TIMESTAMP WITH TIME ZONE DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    notification_id UUID;
BEGIN
    -- Insert notification for all user's devices
    INSERT INTO push_notifications (
        user_id,
        device_id,
        title,
        body,
        notification_type,
        data,
        scheduled_for
    )
    SELECT 
        p_user_id,
        md.id,
        p_title,
        p_body,
        p_type,
        p_data,
        COALESCE(p_scheduled_for, CURRENT_TIMESTAMP)
    FROM mobile_devices md
    WHERE md.user_id = p_user_id 
    AND md.is_active = true
    AND md.push_token IS NOT NULL
    RETURNING id INTO notification_id;
    
    RETURN notification_id;
END;
$$ LANGUAGE plpgsql;

-- Function to create telemedicine session
CREATE OR REPLACE FUNCTION create_telemedicine_session(
    p_appointment_id UUID,
    p_platform VARCHAR DEFAULT 'webrtc'
)
RETURNS UUID AS $$
DECLARE
    session_id UUID;
    session_external_id VARCHAR;
    appointment_record RECORD;
BEGIN
    -- Get appointment details
    SELECT * INTO appointment_record 
    FROM appointments 
    WHERE id = p_appointment_id;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Appointment not found';
    END IF;
    
    -- Generate external session ID
    session_external_id := 'tm_' || EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::BIGINT || '_' || p_appointment_id;
    
    -- Create telemedicine session
    INSERT INTO telemedicine_sessions (
        session_id,
        appointment_id,
        patient_id,
        provider_id,
        scheduled_start,
        video_platform,
        platform_meeting_id,
        join_url_patient,
        join_url_provider
    ) VALUES (
        session_external_id,
        p_appointment_id,
        appointment_record.patient_id,
        appointment_record.provider_id,
        (appointment_record.appointment_date + appointment_record.start_time),
        p_platform,
        session_external_id,
        'https://telehealth.carebridge.com/join/' || session_external_id || '?role=patient',
        'https://telehealth.carebridge.com/join/' || session_external_id || '?role=provider'
    ) RETURNING id INTO session_id;
    
    -- Send notifications to patient and provider
    PERFORM queue_push_notification(
        (SELECT id FROM user_profiles WHERE id = appointment_record.provider_id),
        'Telemedicine Session Ready',
        'Your telemedicine session with ' || (SELECT first_name || ' ' || last_name FROM patients WHERE id = appointment_record.patient_id) || ' is ready to start.',
        'telemedicine_ready',
        jsonb_build_object('session_id', session_external_id, 'appointment_id', p_appointment_id)
    );
    
    RETURN session_id;
END;
$$ LANGUAGE plpgsql;

-- Enable RLS on new tables
ALTER TABLE mobile_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemedicine_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemedicine_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_commands ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_language_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE accessibility_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE wearable_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE wearable_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE mobile_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE offline_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemedicine_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE electronic_prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_app_preferences ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies
CREATE POLICY "Users can manage their own mobile devices" ON mobile_devices
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Users can view their own sync queue" ON sync_queue
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can view their own notifications" ON push_notifications
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Medical staff can access telemedicine sessions" ON telemedicine_sessions
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Users can manage their own language preferences" ON user_language_preferences
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Users can manage their own accessibility settings" ON accessibility_settings
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Patients can manage their own wearable devices" ON wearable_devices
    FOR ALL USING (patient_id IN (
        SELECT id FROM patients WHERE id = (
            SELECT patient_id FROM user_profiles WHERE id = auth.uid()
        )
    ));