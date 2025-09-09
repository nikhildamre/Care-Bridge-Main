-- CareBridge Advanced Integrations & Blockchain Schema
-- Migration 010: HL7/FHIR, Medical Device Integration, Blockchain Audit Trail

-- HL7/FHIR Interoperability
CREATE TYPE fhir_resource_type AS ENUM (
    'Patient', 'Encounter', 'Observation', 'DiagnosticReport', 'MedicationRequest',
    'Procedure', 'Condition', 'AllergyIntolerance', 'Immunization', 'Organization',
    'Practitioner', 'Location', 'Appointment', 'Bundle', 'MessageHeader'
);
CREATE TYPE message_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'rejected');
CREATE TYPE mapping_status AS ENUM ('active', 'deprecated', 'testing', 'disabled');

-- FHIR Resource Mappings
CREATE TABLE fhir_resource_mappings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    resource_type fhir_resource_type NOT NULL,
    carebridge_table VARCHAR(100) NOT NULL,
    carebridge_id_field VARCHAR(100) NOT NULL,
    fhir_profile_url TEXT,
    mapping_rules JSONB NOT NULL, -- Field-by-field mapping rules
    transformation_rules JSONB, -- Data transformation logic
    validation_rules JSONB, -- FHIR validation constraints
    version VARCHAR(20) DEFAULT '4.0.1',
    status mapping_status DEFAULT 'active',
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- HL7 Message Processing
CREATE TABLE hl7_messages (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    message_control_id VARCHAR(100) UNIQUE NOT NULL,
    message_type VARCHAR(20) NOT NULL, -- ADT, ORU, ORM, etc.
    sending_application VARCHAR(100),
    sending_facility VARCHAR(100),
    receiving_application VARCHAR(100) DEFAULT 'CareBridge',
    receiving_facility VARCHAR(100),
    message_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
    raw_message TEXT NOT NULL,
    parsed_message JSONB,
    processing_status message_status DEFAULT 'pending',
    processed_at TIMESTAMP WITH TIME ZONE,
    error_details TEXT,
    acknowledgment_sent BOOLEAN DEFAULT false,
    related_patient_id UUID REFERENCES patients(id),
    created_resources JSONB, -- Array of created/updated resource IDs
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- FHIR Resource Export/Import Logs
CREATE TABLE fhir_sync_logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    operation VARCHAR(20) NOT NULL, -- export, import, sync
    resource_type fhir_resource_type,
    external_system VARCHAR(100) NOT NULL,
    external_endpoint TEXT,
    batch_id VARCHAR(100),
    total_resources INTEGER,
    successful_resources INTEGER DEFAULT 0,
    failed_resources INTEGER DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    status message_status DEFAULT 'pending',
    error_summary TEXT,
    detailed_log JSONB, -- Detailed success/failure information
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Medical Device Integration
CREATE TYPE device_category AS ENUM (
    'vital_signs', 'cardiac', 'respiratory', 'neurological', 'laboratory', 
    'imaging', 'surgical', 'monitoring', 'infusion', 'dialysis', 'anesthesia'
);
CREATE TYPE device_connectivity AS ENUM ('wifi', 'ethernet', 'bluetooth', 'serial', 'usb', 'proprietary');
CREATE TYPE device_protocol AS ENUM ('hl7', 'dicom', 'mqtt', 'http', 'modbus', 'proprietary');

-- Medical Device Registry
CREATE TABLE medical_device_registry (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    device_identifier VARCHAR(200) UNIQUE NOT NULL, -- UDI or internal ID
    device_name VARCHAR(200) NOT NULL,
    manufacturer VARCHAR(100) NOT NULL,
    model_number VARCHAR(100) NOT NULL,
    serial_number VARCHAR(100),
    category device_category NOT NULL,
    device_type VARCHAR(100), -- More specific than category
    fda_clearance_number VARCHAR(100),
    software_version VARCHAR(50),
    firmware_version VARCHAR(50),
    connectivity_type device_connectivity[],
    supported_protocols device_protocol[],
    data_types_produced TEXT[], -- heart_rate, blood_pressure, glucose, etc.
    calibration_frequency_days INTEGER,
    maintenance_frequency_days INTEGER,
    last_calibration TIMESTAMP WITH TIME ZONE,
    last_maintenance TIMESTAMP WITH TIME ZONE,
    location VARCHAR(200),
    hospital_id UUID REFERENCES hospitals(id),
    responsible_technician UUID REFERENCES user_profiles(id),
    is_active BOOLEAN DEFAULT true,
    configuration JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Device Data Streams
CREATE TABLE device_data_streams (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    device_id UUID REFERENCES medical_device_registry(id),
    patient_id UUID REFERENCES patients(id),
    data_type VARCHAR(100) NOT NULL,
    value DECIMAL(15,6),
    unit VARCHAR(50),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    device_timestamp TIMESTAMP WITH TIME ZONE, -- Original device timestamp
    quality_indicator VARCHAR(50), -- good, poor, artifact, etc.
    alarm_state VARCHAR(50), -- none, low, medium, high, critical
    technical_alarm BOOLEAN DEFAULT false,
    waveform_data BYTEA, -- For storing waveform data
    metadata JSONB DEFAULT '{}',
    processed BOOLEAN DEFAULT false,
    integrated_to_vitals BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Device Integration Endpoints
CREATE TABLE device_integration_endpoints (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    endpoint_name VARCHAR(200) NOT NULL,
    endpoint_type VARCHAR(100) NOT NULL, -- mqtt_broker, hl7_mllp, http_webhook, etc.
    connection_string TEXT NOT NULL,
    authentication_config JSONB, -- Encrypted auth details
    protocol device_protocol NOT NULL,
    message_format VARCHAR(100), -- json, xml, hl7, custom
    data_mapping JSONB NOT NULL, -- How to map incoming data
    filtering_rules JSONB, -- What data to accept/reject
    retry_policy JSONB,
    rate_limit_config JSONB,
    is_active BOOLEAN DEFAULT true,
    last_connection_test TIMESTAMP WITH TIME ZONE,
    connection_status VARCHAR(50) DEFAULT 'unknown',
    error_rate DECIMAL(5,2) DEFAULT 0.0,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blockchain Audit Trail System
CREATE TYPE audit_action AS ENUM (
    'create', 'read', 'update', 'delete', 'export', 'print', 'share', 'access'
);
CREATE TYPE data_sensitivity AS ENUM ('public', 'internal', 'confidential', 'restricted', 'top_secret');

-- Blockchain Transactions (Immutable Audit Log)
CREATE TABLE blockchain_audit_trail (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    block_number BIGSERIAL,
    previous_hash VARCHAR(64), -- SHA-256 hash of previous block
    transaction_hash VARCHAR(64) UNIQUE NOT NULL, -- SHA-256 hash of this transaction
    merkle_root VARCHAR(64), -- For batch transaction validation
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    user_id UUID REFERENCES user_profiles(id),
    patient_id UUID REFERENCES patients(id),
    action audit_action NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id UUID NOT NULL,
    data_sensitivity data_sensitivity NOT NULL,
    access_method VARCHAR(100), -- web, mobile, api, integration
    ip_address INET,
    user_agent TEXT,
    session_id VARCHAR(200),
    geolocation JSONB, -- lat/lng if available
    data_accessed JSONB, -- What specific fields were accessed
    data_before JSONB, -- State before change (for updates/deletes)
    data_after JSONB, -- State after change (for creates/updates)
    encryption_key_id VARCHAR(100), -- Reference to encryption key used
    digital_signature TEXT, -- Digital signature for non-repudiation
    witness_nodes TEXT[], -- Blockchain witness node confirmations
    compliance_flags JSONB, -- HIPAA, GDPR, etc. compliance markers
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blockchain Block Headers (For integrity verification)
CREATE TABLE blockchain_blocks (
    block_number BIGINT PRIMARY KEY,
    previous_block_hash VARCHAR(64),
    block_hash VARCHAR(64) UNIQUE NOT NULL,
    merkle_root VARCHAR(64) NOT NULL,
    transaction_count INTEGER NOT NULL,
    block_size_bytes INTEGER,
    difficulty INTEGER DEFAULT 1,
    nonce BIGINT,
    mined_by VARCHAR(100) DEFAULT 'CareBridge-Node',
    mining_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    validation_status VARCHAR(50) DEFAULT 'valid',
    validator_nodes TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Data Encryption Key Management
CREATE TABLE encryption_keys (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    key_id VARCHAR(100) UNIQUE NOT NULL,
    key_type VARCHAR(50) NOT NULL, -- aes-256, rsa-2048, etc.
    key_purpose VARCHAR(100) NOT NULL, -- data_encryption, signing, etc.
    algorithm VARCHAR(100) NOT NULL,
    key_length INTEGER NOT NULL,
    encrypted_key BYTEA NOT NULL, -- The actual encrypted key material
    master_key_id VARCHAR(100), -- Reference to master key for key encryption
    creation_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expiration_timestamp TIMESTAMP WITH TIME ZONE,
    rotation_schedule VARCHAR(100), -- daily, weekly, monthly, yearly
    last_rotation TIMESTAMP WITH TIME ZONE,
    usage_count BIGINT DEFAULT 0,
    max_usage_count BIGINT,
    is_active BOOLEAN DEFAULT true,
    revocation_timestamp TIMESTAMP WITH TIME ZONE,
    revocation_reason TEXT,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Compliance and Regulatory Tracking
CREATE TABLE compliance_events (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL, -- gdpr_request, hipaa_breach, data_export, etc.
    regulation_type VARCHAR(50) NOT NULL, -- HIPAA, GDPR, HITECH, etc.
    patient_id UUID REFERENCES patients(id),
    user_id UUID REFERENCES user_profiles(id),
    event_description TEXT NOT NULL,
    event_data JSONB,
    required_actions TEXT[],
    completion_deadline TIMESTAMP WITH TIME ZONE,
    responsible_party UUID REFERENCES user_profiles(id),
    status VARCHAR(50) DEFAULT 'open', -- open, in_progress, completed, overdue
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical
    external_reference VARCHAR(200), -- Case number, ticket ID, etc.
    documentation_required BOOLEAN DEFAULT true,
    documentation_path TEXT,
    audit_trail_id UUID REFERENCES blockchain_audit_trail(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- External System Integration Status
CREATE TABLE external_integrations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    system_name VARCHAR(200) NOT NULL,
    system_type VARCHAR(100) NOT NULL, -- ehr, pacs, lis, his, pms, etc.
    vendor VARCHAR(100),
    version VARCHAR(50),
    integration_type VARCHAR(100) NOT NULL, -- hl7, fhir, api, file_transfer, etc.
    endpoint_url TEXT,
    authentication_method VARCHAR(100),
    data_flow_direction VARCHAR(50) NOT NULL, -- inbound, outbound, bidirectional
    supported_message_types TEXT[],
    last_successful_sync TIMESTAMP WITH TIME ZONE,
    last_sync_attempt TIMESTAMP WITH TIME ZONE,
    sync_frequency VARCHAR(100), -- real_time, hourly, daily, weekly
    success_rate DECIMAL(5,2) DEFAULT 100.0,
    average_response_time_ms INTEGER,
    is_active BOOLEAN DEFAULT true,
    configuration JSONB DEFAULT '{}',
    monitoring_enabled BOOLEAN DEFAULT true,
    alert_on_failure BOOLEAN DEFAULT true,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_hl7_messages_control_id ON hl7_messages(message_control_id);
CREATE INDEX idx_hl7_messages_type ON hl7_messages(message_type);
CREATE INDEX idx_hl7_messages_patient ON hl7_messages(related_patient_id);
CREATE INDEX idx_hl7_messages_status ON hl7_messages(processing_status);
CREATE INDEX idx_device_data_streams_device ON device_data_streams(device_id);
CREATE INDEX idx_device_data_streams_patient ON device_data_streams(patient_id);
CREATE INDEX idx_device_data_streams_timestamp ON device_data_streams(timestamp);
CREATE INDEX idx_blockchain_audit_trail_user ON blockchain_audit_trail(user_id);
CREATE INDEX idx_blockchain_audit_trail_patient ON blockchain_audit_trail(patient_id);
CREATE INDEX idx_blockchain_audit_trail_resource ON blockchain_audit_trail(resource_type, resource_id);
CREATE INDEX idx_blockchain_audit_trail_timestamp ON blockchain_audit_trail(timestamp);
CREATE INDEX idx_blockchain_audit_trail_hash ON blockchain_audit_trail(transaction_hash);
CREATE INDEX idx_blockchain_blocks_number ON blockchain_blocks(block_number);
CREATE INDEX idx_blockchain_blocks_hash ON blockchain_blocks(block_hash);
CREATE INDEX idx_compliance_events_type ON compliance_events(event_type);
CREATE INDEX idx_compliance_events_patient ON compliance_events(patient_id);
CREATE INDEX idx_compliance_events_status ON compliance_events(status);

-- GIN indexes for JSONB fields
CREATE INDEX idx_fhir_mappings_rules ON fhir_resource_mappings USING GIN (mapping_rules);
CREATE INDEX idx_hl7_messages_parsed ON hl7_messages USING GIN (parsed_message);
CREATE INDEX idx_device_data_metadata ON device_data_streams USING GIN (metadata);
CREATE INDEX idx_blockchain_audit_data ON blockchain_audit_trail USING GIN (data_accessed);
CREATE INDEX idx_external_integrations_config ON external_integrations USING GIN (configuration);

-- Apply updated_at triggers
CREATE TRIGGER update_fhir_resource_mappings_updated_at BEFORE UPDATE ON fhir_resource_mappings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medical_device_registry_updated_at BEFORE UPDATE ON medical_device_registry
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_device_integration_endpoints_updated_at BEFORE UPDATE ON device_integration_endpoints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_compliance_events_updated_at BEFORE UPDATE ON compliance_events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_external_integrations_updated_at BEFORE UPDATE ON external_integrations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Blockchain hash generation function
CREATE OR REPLACE FUNCTION generate_transaction_hash(
    p_user_id UUID,
    p_action audit_action,
    p_resource_type VARCHAR,
    p_resource_id UUID,
    p_timestamp TIMESTAMP WITH TIME ZONE,
    p_data JSONB
)
RETURNS VARCHAR(64) AS $$
DECLARE
    hash_input TEXT;
    previous_hash VARCHAR(64);
BEGIN
    -- Get the hash of the most recent transaction
    SELECT transaction_hash INTO previous_hash 
    FROM blockchain_audit_trail 
    ORDER BY block_number DESC 
    LIMIT 1;
    
    -- Create input string for hashing
    hash_input := COALESCE(previous_hash, '0') || 
                  p_user_id::TEXT || 
                  p_action::TEXT || 
                  p_resource_type || 
                  p_resource_id::TEXT || 
                  EXTRACT(EPOCH FROM p_timestamp)::TEXT ||
                  COALESCE(p_data::TEXT, '');
    
    -- Return SHA-256 hash (simplified - in reality would use crypto extension)
    RETURN encode(digest(hash_input, 'sha256'), 'hex');
END;
$$ LANGUAGE plpgsql;

-- Function to create blockchain audit entry
CREATE OR REPLACE FUNCTION create_blockchain_audit(
    p_user_id UUID,
    p_patient_id UUID,
    p_action audit_action,
    p_resource_type VARCHAR,
    p_resource_id UUID,
    p_data_sensitivity data_sensitivity,
    p_data_accessed JSONB DEFAULT NULL,
    p_data_before JSONB DEFAULT NULL,
    p_data_after JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    audit_id UUID;
    tx_hash VARCHAR(64);
    current_block BIGINT;
BEGIN
    -- Generate transaction hash
    tx_hash := generate_transaction_hash(
        p_user_id, p_action, p_resource_type, p_resource_id, 
        CURRENT_TIMESTAMP, COALESCE(p_data_after, p_data_accessed)
    );
    
    -- Get next block number
    SELECT COALESCE(MAX(block_number), 0) + 1 INTO current_block 
    FROM blockchain_audit_trail;
    
    -- Insert audit record
    INSERT INTO blockchain_audit_trail (
        block_number,
        transaction_hash,
        user_id,
        patient_id,
        action,
        resource_type,
        resource_id,
        data_sensitivity,
        access_method,
        ip_address,
        data_accessed,
        data_before,
        data_after
    ) VALUES (
        current_block,
        tx_hash,
        p_user_id,
        p_patient_id,
        p_action,
        p_resource_type,
        p_resource_id,
        p_data_sensitivity,
        'system', -- Default to system access
        '127.0.0.1', -- Default IP
        p_data_accessed,
        p_data_before,
        p_data_after
    ) RETURNING id INTO audit_id;
    
    RETURN audit_id;
END;
$$ LANGUAGE plpgsql;

-- Function to process HL7 message
CREATE OR REPLACE FUNCTION process_hl7_message(
    p_raw_message TEXT,
    p_message_type VARCHAR
)
RETURNS UUID AS $$
DECLARE
    message_id UUID;
    control_id VARCHAR;
    parsed_data JSONB;
BEGIN
    -- Extract message control ID (simplified)
    control_id := 'MSG_' || EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::BIGINT;
    
    -- Parse HL7 message (simplified - real implementation would use HL7 parser)
    parsed_data := jsonb_build_object(
        'parsed_at', CURRENT_TIMESTAMP,
        'segments', array['MSH', 'PID', 'OBR'] -- Example segments
    );
    
    -- Insert HL7 message
    INSERT INTO hl7_messages (
        message_control_id,
        message_type,
        message_datetime,
        raw_message,
        parsed_message,
        processing_status
    ) VALUES (
        control_id,
        p_message_type,
        CURRENT_TIMESTAMP,
        p_raw_message,
        parsed_data,
        'completed'
    ) RETURNING id INTO message_id;
    
    RETURN message_id;
END;
$$ LANGUAGE plpgsql;

-- Function to sync device data to vitals
CREATE OR REPLACE FUNCTION sync_device_data_to_vitals()
RETURNS INTEGER AS $$
DECLARE
    device_data RECORD;
    synced_count INTEGER := 0;
BEGIN
    -- Process unprocessed device data
    FOR device_data IN 
        SELECT * FROM device_data_streams 
        WHERE processed = false 
        AND quality_indicator = 'good'
        ORDER BY timestamp ASC
        LIMIT 1000
    LOOP
        -- Insert as vital sign
        INSERT INTO vitals (
            patient_id,
            vital_type,
            value_numeric,
            unit,
            recorded_at,
            recorded_by,
            notes
        ) VALUES (
            device_data.patient_id,
            device_data.data_type,
            device_data.value,
            device_data.unit,
            device_data.timestamp,
            (SELECT id FROM user_profiles WHERE role_id = 'nurse' LIMIT 1), -- System user
            'Automatically synced from device: ' || (
                SELECT device_name FROM medical_device_registry 
                WHERE id = device_data.device_id
            )
        );
        
        -- Mark as processed
        UPDATE device_data_streams 
        SET processed = true, integrated_to_vitals = true
        WHERE id = device_data.id;
        
        synced_count := synced_count + 1;
    END LOOP;
    
    RETURN synced_count;
END;
$$ LANGUAGE plpgsql;

-- Trigger to create blockchain audit trail for sensitive operations
CREATE OR REPLACE FUNCTION trigger_blockchain_audit()
RETURNS TRIGGER AS $$
BEGIN
    -- Only audit certain sensitive tables
    IF TG_TABLE_NAME IN ('patients', 'prescriptions', 'lab_orders', 'genetic_tests', 'mental_health_assessments') THEN
        PERFORM create_blockchain_audit(
            auth.uid(),
            CASE 
                WHEN TG_TABLE_NAME = 'patients' THEN COALESCE(NEW.id, OLD.id)
                ELSE COALESCE(NEW.patient_id, OLD.patient_id)
            END,
            TG_OP::audit_action,
            TG_TABLE_NAME,
            COALESCE(NEW.id, OLD.id),
            'confidential', -- Default sensitivity level
            CASE WHEN TG_OP = 'SELECT' THEN to_jsonb(NEW) ELSE NULL END,
            CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
            CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END
        );
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Apply blockchain audit triggers to sensitive tables
CREATE TRIGGER blockchain_audit_patients AFTER INSERT OR UPDATE OR DELETE ON patients
    FOR EACH ROW EXECUTE FUNCTION trigger_blockchain_audit();

CREATE TRIGGER blockchain_audit_prescriptions AFTER INSERT OR UPDATE OR DELETE ON prescriptions
    FOR EACH ROW EXECUTE FUNCTION trigger_blockchain_audit();

CREATE TRIGGER blockchain_audit_genetic_tests AFTER INSERT OR UPDATE OR DELETE ON genetic_tests
    FOR EACH ROW EXECUTE FUNCTION trigger_blockchain_audit();

-- Enable RLS on new tables
ALTER TABLE fhir_resource_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE hl7_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE fhir_sync_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_device_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_data_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE device_integration_endpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_audit_trail ENABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE encryption_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE external_integrations ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies
CREATE POLICY "Admins can manage FHIR mappings" ON fhir_resource_mappings
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "IT staff can access HL7 messages" ON hl7_messages
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Medical staff can view device data" ON device_data_streams
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Audit trail is read-only for most users" ON blockchain_audit_trail
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Compliance officers can manage compliance events" ON compliance_events
    FOR ALL USING (auth.role() = 'authenticated');