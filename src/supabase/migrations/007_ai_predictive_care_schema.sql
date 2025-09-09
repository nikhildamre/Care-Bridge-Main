-- CareBridge AI & Predictive Care Enhancement Schema
-- Migration 007: AI/ML, Clinical Decision Support, Predictive Analytics

-- Enable vector extension for AI embeddings
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- AI/ML Model Management
CREATE TYPE model_status AS ENUM ('training', 'active', 'deprecated', 'testing');
CREATE TYPE prediction_confidence AS ENUM ('low', 'medium', 'high', 'very_high');
CREATE TYPE alert_severity AS ENUM ('info', 'warning', 'urgent', 'critical');

-- AI Models Registry
CREATE TABLE ai_models (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    version VARCHAR(50) NOT NULL,
    model_type VARCHAR(100) NOT NULL, -- risk_prediction, diagnosis_support, drug_optimization, etc.
    description TEXT,
    training_data_summary JSONB,
    performance_metrics JSONB, -- accuracy, precision, recall, f1_score
    status model_status DEFAULT 'training',
    deployment_date TIMESTAMP WITH TIME ZONE,
    last_retrained TIMESTAMP WITH TIME ZONE,
    config JSONB DEFAULT '{}',
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(name, version)
);

-- Clinical Decision Support Rules
CREATE TABLE cds_rules (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    rule_name VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL, -- drug_interaction, diagnosis_suggestion, risk_assessment
    condition_criteria JSONB NOT NULL, -- Complex conditions in JSON format
    action_type VARCHAR(100) NOT NULL, -- alert, recommendation, auto_order
    action_payload JSONB NOT NULL,
    priority INTEGER DEFAULT 5, -- 1-10 scale
    is_active BOOLEAN DEFAULT true,
    evidence_level VARCHAR(50), -- Grade A, B, C evidence
    source_reference TEXT,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Risk Prediction Models and Scores
CREATE TABLE patient_risk_scores (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    model_id UUID REFERENCES ai_models(id),
    risk_type VARCHAR(100) NOT NULL, -- sepsis, heart_failure, readmission, falls, mortality
    risk_score DECIMAL(5,4) NOT NULL, -- 0.0000 to 1.0000
    confidence prediction_confidence NOT NULL,
    contributing_factors JSONB, -- Array of factors that influenced the score
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE,
    reviewed_by UUID REFERENCES user_profiles(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Predictive Alerts
CREATE TABLE predictive_alerts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    alert_type VARCHAR(100) NOT NULL,
    severity alert_severity NOT NULL,
    title VARCHAR(300) NOT NULL,
    message TEXT NOT NULL,
    model_id UUID REFERENCES ai_models(id),
    risk_score_id UUID REFERENCES patient_risk_scores(id),
    cds_rule_id UUID REFERENCES cds_rules(id),
    triggered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    acknowledged_by UUID REFERENCES user_profiles(id),
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES user_profiles(id),
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolution_notes TEXT,
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Drug Interaction & Optimization Engine
CREATE TABLE drug_interactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    drug_a_name VARCHAR(300) NOT NULL,
    drug_a_rxnorm_id VARCHAR(50),
    drug_b_name VARCHAR(300) NOT NULL,
    drug_b_rxnorm_id VARCHAR(50),
    interaction_type VARCHAR(100) NOT NULL, -- contraindicated, major, moderate, minor
    severity_score INTEGER NOT NULL, -- 1-10
    mechanism TEXT,
    clinical_effects TEXT,
    management_recommendations TEXT,
    evidence_level VARCHAR(50),
    source_references TEXT[],
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Personalized Drug Dosing Recommendations
CREATE TABLE dosing_recommendations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    prescription_id UUID REFERENCES prescriptions(id),
    medication_name VARCHAR(300) NOT NULL,
    current_dosage VARCHAR(200),
    recommended_dosage VARCHAR(200),
    reasoning TEXT NOT NULL,
    confidence_score DECIMAL(3,2), -- 0.00 to 1.00
    model_id UUID REFERENCES ai_models(id),
    patient_factors JSONB, -- age, weight, kidney function, genetic markers, etc.
    created_by_ai BOOLEAN DEFAULT true,
    reviewed_by UUID REFERENCES user_profiles(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'pending', -- pending, accepted, rejected, modified
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Automated Clinical Documentation
CREATE TABLE voice_transcriptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id),
    patient_id UUID REFERENCES patients(id),
    session_id VARCHAR(100) NOT NULL,
    audio_file_url TEXT,
    raw_transcript TEXT,
    cleaned_transcript TEXT,
    confidence_score DECIMAL(3,2),
    language VARCHAR(10) DEFAULT 'en',
    duration_seconds INTEGER,
    transcription_model VARCHAR(100),
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Structured Clinical Notes from Voice
CREATE TABLE ai_generated_notes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    transcription_id UUID REFERENCES voice_transcriptions(id),
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    provider_id UUID REFERENCES user_profiles(id),
    note_type VARCHAR(100) NOT NULL, -- soap, discharge, consultation, procedure
    structured_content JSONB NOT NULL, -- Organized sections like chief_complaint, assessment, plan
    confidence_score DECIMAL(3,2),
    ai_model_version VARCHAR(50),
    human_reviewed BOOLEAN DEFAULT false,
    reviewed_by UUID REFERENCES user_profiles(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    approved_for_use BOOLEAN DEFAULT false,
    corrections JSONB, -- Any manual corrections made
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Medical Image Analysis (for future DICOM integration)
CREATE TABLE medical_images (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    study_id VARCHAR(100) UNIQUE NOT NULL,
    modality VARCHAR(50) NOT NULL, -- CT, MRI, X-RAY, US, etc.
    body_part VARCHAR(100),
    study_date DATE NOT NULL,
    study_description TEXT,
    image_count INTEGER DEFAULT 1,
    file_size_bytes BIGINT,
    dicom_metadata JSONB,
    ai_analysis_results JSONB, -- AI findings, annotations, measurements
    radiologist_report TEXT,
    reported_by UUID REFERENCES user_profiles(id),
    reported_at TIMESTAMP WITH TIME ZONE,
    study_status VARCHAR(50) DEFAULT 'pending', -- pending, in_progress, completed, reviewed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI-detected patterns in lab results
CREATE TABLE lab_pattern_analysis (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    analysis_period_start DATE NOT NULL,
    analysis_period_end DATE NOT NULL,
    lab_parameter VARCHAR(100) NOT NULL, -- glucose, hemoglobin, creatinine, etc.
    pattern_type VARCHAR(100) NOT NULL, -- trending_up, trending_down, cyclical, abnormal_spike
    statistical_significance DECIMAL(4,3), -- p-value
    trend_analysis JSONB, -- slope, correlation, seasonal patterns
    clinical_significance TEXT,
    recommendations TEXT,
    model_id UUID REFERENCES ai_models(id),
    confidence prediction_confidence NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Knowledge Base for AI Training and Reference
CREATE TABLE medical_knowledge_base (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    content_type VARCHAR(100) NOT NULL, -- guideline, research_paper, drug_info, diagnosis_criteria
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    content_vector vector(1536), -- OpenAI embedding dimension
    source VARCHAR(200),
    publication_date DATE,
    evidence_level VARCHAR(50),
    medical_specialty VARCHAR(100),
    keywords TEXT[],
    version VARCHAR(50) DEFAULT '1.0',
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Real-time Patient Monitoring (IoT Integration)
CREATE TABLE monitoring_devices (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    device_id VARCHAR(100) UNIQUE NOT NULL,
    device_type VARCHAR(100) NOT NULL, -- cardiac_monitor, pulse_oximeter, glucose_meter, etc.
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    firmware_version VARCHAR(50),
    last_calibration TIMESTAMP WITH TIME ZONE,
    hospital_id UUID REFERENCES hospitals(id),
    location VARCHAR(200),
    is_active BOOLEAN DEFAULT true,
    configuration JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Real-time vitals from monitoring devices
CREATE TABLE real_time_vitals (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    device_id UUID REFERENCES monitoring_devices(id),
    vital_type VARCHAR(100) NOT NULL,
    value DECIMAL(10,3) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    quality_score DECIMAL(3,2), -- Data quality score 0-1
    is_anomaly BOOLEAN DEFAULT false,
    anomaly_score DECIMAL(5,4), -- AI-calculated anomaly score
    processed_by_ai BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI Performance Tracking
CREATE TABLE ai_model_performance (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    model_id UUID REFERENCES ai_models(id),
    evaluation_date DATE NOT NULL,
    dataset_size INTEGER,
    accuracy DECIMAL(5,4),
    precision_score DECIMAL(5,4),
    recall DECIMAL(5,4),
    f1_score DECIMAL(5,4),
    auc_roc DECIMAL(5,4),
    false_positive_rate DECIMAL(5,4),
    false_negative_rate DECIMAL(5,4),
    clinical_accuracy DECIMAL(5,4), -- Real-world clinical validation
    user_satisfaction_score DECIMAL(3,2),
    bias_metrics JSONB, -- Fairness across different patient groups
    drift_detection JSONB, -- Model drift metrics
    notes TEXT,
    evaluated_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_patient_risk_scores_patient ON patient_risk_scores(patient_id);
CREATE INDEX idx_patient_risk_scores_type ON patient_risk_scores(risk_type);
CREATE INDEX idx_patient_risk_scores_calculated ON patient_risk_scores(calculated_at);
CREATE INDEX idx_predictive_alerts_patient ON predictive_alerts(patient_id);
CREATE INDEX idx_predictive_alerts_severity ON predictive_alerts(severity);
CREATE INDEX idx_predictive_alerts_active ON predictive_alerts(is_active);
CREATE INDEX idx_drug_interactions_drugs ON drug_interactions(drug_a_name, drug_b_name);
CREATE INDEX idx_real_time_vitals_patient ON real_time_vitals(patient_id);
CREATE INDEX idx_real_time_vitals_timestamp ON real_time_vitals(timestamp);
CREATE INDEX idx_voice_transcriptions_session ON voice_transcriptions(session_id);
CREATE INDEX idx_medical_images_patient ON medical_images(patient_id);
CREATE INDEX idx_medical_images_study ON medical_images(study_id);

-- Vector similarity search index for knowledge base
CREATE INDEX idx_medical_knowledge_vector ON medical_knowledge_base USING ivfflat (content_vector vector_cosine_ops);

-- Create GIN indexes for JSONB fields
CREATE INDEX idx_ai_models_config ON ai_models USING GIN (config);
CREATE INDEX idx_cds_rules_criteria ON cds_rules USING GIN (condition_criteria);
CREATE INDEX idx_risk_scores_factors ON patient_risk_scores USING GIN (contributing_factors);
CREATE INDEX idx_ai_generated_notes_content ON ai_generated_notes USING GIN (structured_content);

-- Apply updated_at triggers
CREATE TRIGGER update_ai_models_updated_at BEFORE UPDATE ON ai_models
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cds_rules_updated_at BEFORE UPDATE ON cds_rules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_drug_interactions_updated_at BEFORE UPDATE ON drug_interactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_generated_notes_updated_at BEFORE UPDATE ON ai_generated_notes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_medical_images_updated_at BEFORE UPDATE ON medical_images
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_monitoring_devices_updated_at BEFORE UPDATE ON monitoring_devices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Audit triggers for AI-related tables
CREATE TRIGGER audit_patient_risk_scores AFTER INSERT OR UPDATE OR DELETE ON patient_risk_scores
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_predictive_alerts AFTER INSERT OR UPDATE OR DELETE ON predictive_alerts
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_ai_generated_notes AFTER INSERT OR UPDATE OR DELETE ON ai_generated_notes
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

-- Function to calculate risk score trends
CREATE OR REPLACE FUNCTION calculate_risk_trends(
    p_patient_id UUID,
    p_risk_type VARCHAR,
    p_days_back INTEGER DEFAULT 30
)
RETURNS TABLE (
    date DATE,
    risk_score DECIMAL,
    trend_direction VARCHAR,
    trend_magnitude DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    WITH risk_data AS (
        SELECT 
            DATE(calculated_at) as calc_date,
            AVG(risk_score) as avg_score
        FROM patient_risk_scores 
        WHERE patient_id = p_patient_id 
        AND risk_type = p_risk_type
        AND calculated_at >= CURRENT_DATE - INTERVAL '%s days' 
        GROUP BY DATE(calculated_at)
        ORDER BY calc_date
    ),
    trends AS (
        SELECT 
            calc_date,
            avg_score,
            LAG(avg_score) OVER (ORDER BY calc_date) as prev_score
        FROM risk_data
    )
    SELECT 
        calc_date,
        avg_score,
        CASE 
            WHEN prev_score IS NULL THEN 'baseline'
            WHEN avg_score > prev_score THEN 'increasing'
            WHEN avg_score < prev_score THEN 'decreasing'
            ELSE 'stable'
        END as trend_direction,
        COALESCE(ABS(avg_score - prev_score), 0) as trend_magnitude
    FROM trends;
END;
$$ LANGUAGE plpgsql;

-- Function to trigger predictive alerts based on risk scores
CREATE OR REPLACE FUNCTION check_risk_alerts()
RETURNS TRIGGER AS $$
DECLARE
    alert_threshold DECIMAL;
    alert_message TEXT;
BEGIN
    -- Check for high-risk scores that should trigger alerts
    IF NEW.risk_score >= 0.8 AND NEW.confidence IN ('high', 'very_high') THEN
        -- Determine alert severity based on risk type and score
        CASE NEW.risk_type
            WHEN 'sepsis' THEN 
                alert_threshold := 0.8;
                alert_message := format('High sepsis risk detected (%.2f%%). Immediate evaluation recommended.', NEW.risk_score * 100);
            WHEN 'mortality' THEN 
                alert_threshold := 0.9;
                alert_message := format('Critical mortality risk (%.2f%%). Urgent intervention required.', NEW.risk_score * 100);
            WHEN 'readmission' THEN 
                alert_threshold := 0.7;
                alert_message := format('High readmission risk (%.2f%%). Discharge planning review needed.', NEW.risk_score * 100);
            ELSE 
                alert_threshold := 0.8;
                alert_message := format('High %s risk detected (%.2f%%).', NEW.risk_type, NEW.risk_score * 100);
        END CASE;

        -- Insert predictive alert if threshold exceeded
        IF NEW.risk_score >= alert_threshold THEN
            INSERT INTO predictive_alerts (
                patient_id,
                alert_type,
                severity,
                title,
                message,
                model_id,
                risk_score_id
            ) VALUES (
                NEW.patient_id,
                NEW.risk_type || '_alert',
                CASE 
                    WHEN NEW.risk_score >= 0.95 THEN 'critical'
                    WHEN NEW.risk_score >= 0.85 THEN 'urgent'
                    ELSE 'warning'
                END,
                'High Risk Alert: ' || INITCAP(REPLACE(NEW.risk_type, '_', ' ')),
                alert_message,
                NEW.model_id,
                NEW.id
            );
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically create alerts for high-risk scores
CREATE TRIGGER trigger_risk_alerts AFTER INSERT ON patient_risk_scores
    FOR EACH ROW EXECUTE FUNCTION check_risk_alerts();

-- Enable RLS on new tables
ALTER TABLE ai_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE cds_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_risk_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictive_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE drug_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE dosing_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE voice_transcriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_generated_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_pattern_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE monitoring_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE real_time_vitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_model_performance ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies for AI tables
CREATE POLICY "Medical staff can view AI models" ON ai_models
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Medical staff can view patient risk scores" ON patient_risk_scores
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Medical staff can view and acknowledge alerts" ON predictive_alerts
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Medical staff can view drug interactions" ON drug_interactions
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Medical staff can view real-time vitals" ON real_time_vitals
    FOR SELECT USING (auth.role() = 'authenticated');