-- CareBridge Specialized Medical Modules Schema
-- Migration 009: Genomics, DICOM Imaging, Mental Health, Population Health

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS btree_gin;

-- Genomics and Precision Medicine
CREATE TYPE genetic_variant_type AS ENUM ('snp', 'cnv', 'indel', 'structural', 'pharmacogenomic');
CREATE TYPE variant_significance AS ENUM ('pathogenic', 'likely_pathogenic', 'uncertain', 'likely_benign', 'benign');
CREATE TYPE test_status AS ENUM ('ordered', 'collected', 'processing', 'completed', 'reported', 'cancelled');

-- Genetic Testing Orders
CREATE TABLE genetic_tests (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    ordered_by UUID REFERENCES user_profiles(id),
    test_type VARCHAR(200) NOT NULL, -- whole_genome, exome, panel, pharmacogenomic, etc.
    test_name VARCHAR(300) NOT NULL,
    indication TEXT NOT NULL,
    genes_of_interest TEXT[], -- Array of gene symbols
    panel_name VARCHAR(200),
    laboratory VARCHAR(200),
    specimen_type VARCHAR(100), -- blood, saliva, tissue
    collection_date DATE,
    processing_started DATE,
    completion_date DATE,
    status test_status DEFAULT 'ordered',
    priority VARCHAR(50) DEFAULT 'routine',
    cost DECIMAL(10,2),
    insurance_approved BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Genetic Variants
CREATE TABLE genetic_variants (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    test_id UUID REFERENCES genetic_tests(id),
    chromosome VARCHAR(10) NOT NULL,
    position BIGINT NOT NULL,
    reference_allele VARCHAR(1000),
    alternate_allele VARCHAR(1000),
    variant_type genetic_variant_type NOT NULL,
    gene_symbol VARCHAR(50),
    gene_id VARCHAR(50), -- HGNC, Ensembl, etc.
    transcript_id VARCHAR(100),
    protein_change VARCHAR(200),
    cdna_change VARCHAR(200),
    rs_id VARCHAR(50), -- dbSNP ID
    clinical_significance variant_significance,
    population_frequency DECIMAL(8,7), -- 0.0000000 to 1.0000000
    quality_score INTEGER,
    read_depth INTEGER,
    allele_frequency DECIMAL(3,2), -- For this patient
    genotype VARCHAR(10), -- 0/0, 0/1, 1/1, etc.
    inheritance_pattern VARCHAR(100),
    disease_associations TEXT[],
    drug_interactions TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Pharmacogenomic Recommendations
CREATE TABLE pharmacogenomic_profiles (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    gene VARCHAR(50) NOT NULL,
    diplotype VARCHAR(100), -- e.g., *1/*2
    phenotype VARCHAR(100), -- e.g., intermediate_metabolizer
    activity_score DECIMAL(3,2),
    medications_affected TEXT[],
    dosing_recommendations JSONB, -- Drug-specific recommendations
    contraindications TEXT[],
    warnings TEXT[],
    evidence_level VARCHAR(50),
    guidelines_source VARCHAR(200), -- CPIC, DPWG, etc.
    last_updated DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(patient_id, gene)
);

-- DICOM Medical Imaging System
CREATE TYPE image_modality AS ENUM ('CT', 'MRI', 'US', 'XR', 'MG', 'NM', 'PT', 'RF', 'DX');
CREATE TYPE study_priority AS ENUM ('routine', 'urgent', 'stat', 'emergency');
CREATE TYPE report_status AS ENUM ('preliminary', 'final', 'addendum', 'cancelled');

-- DICOM Studies
CREATE TABLE dicom_studies (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    study_instance_uid VARCHAR(200) UNIQUE NOT NULL,
    accession_number VARCHAR(100) UNIQUE,
    study_date DATE NOT NULL,
    study_time TIME,
    referring_physician VARCHAR(200),
    study_description TEXT,
    modality image_modality NOT NULL,
    body_part VARCHAR(100),
    priority study_priority DEFAULT 'routine',
    number_of_series INTEGER DEFAULT 0,
    number_of_instances INTEGER DEFAULT 0,
    study_size_bytes BIGINT,
    institution_name VARCHAR(200),
    department VARCHAR(100),
    equipment_manufacturer VARCHAR(100),
    equipment_model VARCHAR(100),
    contrast_used BOOLEAN DEFAULT false,
    contrast_agent VARCHAR(200),
    radiation_dose DECIMAL(10,4), -- For CT, XR studies
    study_status VARCHAR(50) DEFAULT 'scheduled',
    pacs_location TEXT, -- PACS server/path information
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- DICOM Series (groups of images within a study)
CREATE TABLE dicom_series (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    study_id UUID REFERENCES dicom_studies(id) ON DELETE CASCADE,
    series_instance_uid VARCHAR(200) UNIQUE NOT NULL,
    series_number INTEGER,
    series_description TEXT,
    modality image_modality NOT NULL,
    body_part VARCHAR(100),
    slice_thickness DECIMAL(8,4),
    pixel_spacing VARCHAR(50), -- e.g., "0.625\0.625"
    image_orientation VARCHAR(100),
    number_of_images INTEGER DEFAULT 0,
    series_size_bytes BIGINT,
    acquisition_time TIME,
    protocol_name VARCHAR(200),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Radiology Reports
CREATE TABLE radiology_reports (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    study_id UUID REFERENCES dicom_studies(id) ON DELETE CASCADE,
    radiologist_id UUID REFERENCES user_profiles(id),
    report_status report_status DEFAULT 'preliminary',
    dictated_at TIMESTAMP WITH TIME ZONE,
    transcribed_at TIMESTAMP WITH TIME ZONE,
    signed_at TIMESTAMP WITH TIME ZONE,
    clinical_indication TEXT,
    technique TEXT,
    findings TEXT NOT NULL,
    impression TEXT NOT NULL,
    recommendations TEXT,
    critical_results BOOLEAN DEFAULT false,
    critical_communicated_to VARCHAR(200),
    critical_communicated_at TIMESTAMP WITH TIME ZONE,
    structured_findings JSONB, -- Structured reporting data
    measurements JSONB, -- Quantitative measurements
    comparison_studies TEXT[],
    addendum TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI Analysis of Medical Images
CREATE TABLE image_ai_analysis (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    study_id UUID REFERENCES dicom_studies(id),
    series_id UUID REFERENCES dicom_series(id),
    ai_model_id UUID REFERENCES ai_models(id),
    analysis_type VARCHAR(100) NOT NULL, -- lesion_detection, fracture_detection, etc.
    findings JSONB NOT NULL, -- AI-detected findings with coordinates
    confidence_scores JSONB, -- Confidence for each finding
    processing_time_seconds INTEGER,
    model_version VARCHAR(50),
    preprocessed_parameters JSONB,
    postprocessed_results JSONB,
    human_reviewed BOOLEAN DEFAULT false,
    reviewed_by UUID REFERENCES user_profiles(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    clinical_relevance_score DECIMAL(3,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Mental Health Assessment Tools
CREATE TYPE assessment_status AS ENUM ('draft', 'in_progress', 'completed', 'reviewed', 'archived');
CREATE TYPE risk_level AS ENUM ('minimal', 'mild', 'moderate', 'severe', 'extreme');

-- Mental Health Assessments
CREATE TABLE mental_health_assessments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    administered_by UUID REFERENCES user_profiles(id),
    assessment_type VARCHAR(100) NOT NULL, -- PHQ-9, GAD-7, MMSE, etc.
    assessment_name VARCHAR(200) NOT NULL,
    version VARCHAR(20),
    administration_date DATE NOT NULL,
    status assessment_status DEFAULT 'draft',
    total_score INTEGER,
    max_possible_score INTEGER,
    severity_level risk_level,
    risk_flags TEXT[], -- suicide_risk, self_harm, etc.
    responses JSONB NOT NULL, -- Question-answer pairs
    interpretation TEXT,
    recommendations TEXT,
    follow_up_required BOOLEAN DEFAULT false,
    follow_up_timeframe VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Mental Health Treatment Plans
CREATE TABLE mental_health_treatment_plans (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    created_by UUID REFERENCES user_profiles(id),
    assessment_id UUID REFERENCES mental_health_assessments(id),
    plan_name VARCHAR(200) NOT NULL,
    diagnosis_primary VARCHAR(300),
    diagnosis_secondary VARCHAR(300)[],
    treatment_goals JSONB NOT NULL, -- Array of SMART goals
    interventions JSONB NOT NULL, -- Therapeutic interventions
    medications JSONB, -- Psychiatric medications
    therapy_frequency VARCHAR(100),
    therapy_type VARCHAR(100), -- CBT, DBT, psychodynamic, etc.
    progress_measures JSONB, -- How progress will be measured
    crisis_plan JSONB, -- Crisis intervention plan
    support_system JSONB, -- Family, friends, support groups
    barriers_to_treatment TEXT[],
    start_date DATE NOT NULL,
    review_date DATE,
    end_date DATE,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Mental Health Progress Notes
CREATE TABLE mental_health_progress_notes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    treatment_plan_id UUID REFERENCES mental_health_treatment_plans(id),
    provider_id UUID REFERENCES user_profiles(id),
    session_date DATE NOT NULL,
    session_type VARCHAR(100), -- individual, group, family, medication_management
    duration_minutes INTEGER,
    attendance VARCHAR(50), -- present, late, cancelled, no_show
    mood_presentation TEXT,
    behavior_observations TEXT,
    interventions_used TEXT[],
    homework_assigned TEXT,
    homework_completed BOOLEAN,
    progress_towards_goals JSONB, -- Progress on each goal
    risk_assessment JSONB,
    medication_compliance VARCHAR(50),
    side_effects_reported TEXT[],
    plan_for_next_session TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Population Health Management
CREATE TYPE cohort_type AS ENUM ('chronic_disease', 'demographic', 'risk_based', 'insurance', 'custom');
CREATE TYPE outcome_measure AS ENUM ('clinical', 'quality', 'safety', 'financial', 'patient_satisfaction');

-- Patient Cohorts
CREATE TABLE patient_cohorts (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    cohort_type cohort_type NOT NULL,
    inclusion_criteria JSONB NOT NULL,
    exclusion_criteria JSONB,
    created_by UUID REFERENCES user_profiles(id),
    is_dynamic BOOLEAN DEFAULT true, -- Whether membership updates automatically
    last_updated TIMESTAMP WITH TIME ZONE,
    patient_count INTEGER DEFAULT 0,
    target_population_size INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Cohort Membership
CREATE TABLE cohort_memberships (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    cohort_id UUID REFERENCES patient_cohorts(id) ON DELETE CASCADE,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    enrolled_date DATE DEFAULT CURRENT_DATE,
    enrollment_reason TEXT,
    status VARCHAR(50) DEFAULT 'active', -- active, inactive, graduated, transferred
    risk_stratification VARCHAR(50), -- low, medium, high
    assigned_care_manager UUID REFERENCES user_profiles(id),
    last_contact_date DATE,
    next_contact_due DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(cohort_id, patient_id)
);

-- Quality Measures and Outcomes
CREATE TABLE quality_measures (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    measure_name VARCHAR(200) NOT NULL,
    measure_type outcome_measure NOT NULL,
    description TEXT,
    numerator_definition TEXT NOT NULL,
    denominator_definition TEXT NOT NULL,
    data_source VARCHAR(100), -- EHR, claims, patient_reported, etc.
    calculation_method TEXT,
    target_value DECIMAL(5,2),
    target_comparison VARCHAR(20), -- greater_than, less_than, equals, between
    reporting_frequency VARCHAR(50), -- monthly, quarterly, annually
    is_active BOOLEAN DEFAULT true,
    last_calculated TIMESTAMP WITH TIME ZONE,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Quality Measure Results
CREATE TABLE quality_measure_results (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    measure_id UUID REFERENCES quality_measures(id),
    cohort_id UUID REFERENCES patient_cohorts(id),
    reporting_period_start DATE NOT NULL,
    reporting_period_end DATE NOT NULL,
    numerator_count INTEGER NOT NULL,
    denominator_count INTEGER NOT NULL,
    rate DECIMAL(5,2) NOT NULL, -- Calculated rate as percentage
    target_met BOOLEAN NOT NULL,
    variance_from_target DECIMAL(5,2),
    confidence_interval_lower DECIMAL(5,2),
    confidence_interval_upper DECIMAL(5,2),
    stratification_data JSONB, -- Breakdown by demographics, etc.
    exclusions_count INTEGER DEFAULT 0,
    exclusion_reasons JSONB,
    data_quality_score DECIMAL(3,2),
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    calculated_by UUID REFERENCES user_profiles(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Care Management Programs
CREATE TABLE care_management_programs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    program_name VARCHAR(200) NOT NULL,
    description TEXT,
    target_condition VARCHAR(200), -- diabetes, hypertension, heart_failure, etc.
    program_type VARCHAR(100), -- chronic_care, transitional_care, wellness, etc.
    duration_months INTEGER,
    intervention_frequency VARCHAR(100),
    staffing_model JSONB, -- Care team composition
    evidence_base TEXT,
    outcome_measures TEXT[],
    enrollment_criteria JSONB,
    graduation_criteria JSONB,
    cost_per_participant DECIMAL(10,2),
    roi_target DECIMAL(5,2), -- Return on investment target
    is_active BOOLEAN DEFAULT true,
    program_manager UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Social Determinants of Health
CREATE TABLE social_determinants (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    assessment_date DATE NOT NULL,
    assessed_by UUID REFERENCES user_profiles(id),
    housing_status VARCHAR(100),
    housing_stability_risk BOOLEAN DEFAULT false,
    food_security VARCHAR(100),
    food_insecurity_risk BOOLEAN DEFAULT false,
    transportation_barriers BOOLEAN DEFAULT false,
    employment_status VARCHAR(100),
    income_level VARCHAR(100),
    education_level VARCHAR(100),
    social_support_score INTEGER, -- 1-10 scale
    community_resources TEXT[],
    identified_barriers TEXT[],
    intervention_referrals JSONB,
    follow_up_needed BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_genetic_tests_patient ON genetic_tests(patient_id);
CREATE INDEX idx_genetic_variants_patient ON genetic_variants(patient_id);
CREATE INDEX idx_genetic_variants_gene ON genetic_variants(gene_symbol);
CREATE INDEX idx_pharmacogenomic_profiles_patient ON pharmacogenomic_profiles(patient_id);
CREATE INDEX idx_dicom_studies_patient ON dicom_studies(patient_id);
CREATE INDEX idx_dicom_studies_modality ON dicom_studies(modality);
CREATE INDEX idx_dicom_studies_date ON dicom_studies(study_date);
CREATE INDEX idx_radiology_reports_study ON radiology_reports(study_id);
CREATE INDEX idx_mental_health_assessments_patient ON mental_health_assessments(patient_id);
CREATE INDEX idx_mental_health_treatment_plans_patient ON mental_health_treatment_plans(patient_id);
CREATE INDEX idx_cohort_memberships_cohort ON cohort_memberships(cohort_id);
CREATE INDEX idx_cohort_memberships_patient ON cohort_memberships(patient_id);
CREATE INDEX idx_quality_measure_results_measure ON quality_measure_results(measure_id);
CREATE INDEX idx_quality_measure_results_period ON quality_measure_results(reporting_period_start, reporting_period_end);
CREATE INDEX idx_social_determinants_patient ON social_determinants(patient_id);

-- GIN indexes for JSONB fields
CREATE INDEX idx_genetic_variants_disease_associations ON genetic_variants USING GIN (disease_associations);
CREATE INDEX idx_pharmacogenomic_dosing_recommendations ON pharmacogenomic_profiles USING GIN (dosing_recommendations);
CREATE INDEX idx_mental_health_responses ON mental_health_assessments USING GIN (responses);
CREATE INDEX idx_quality_measure_results_stratification ON quality_measure_results USING GIN (stratification_data);

-- Apply updated_at triggers
CREATE TRIGGER update_genetic_tests_updated_at BEFORE UPDATE ON genetic_tests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dicom_studies_updated_at BEFORE UPDATE ON dicom_studies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_radiology_reports_updated_at BEFORE UPDATE ON radiology_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mental_health_assessments_updated_at BEFORE UPDATE ON mental_health_assessments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mental_health_treatment_plans_updated_at BEFORE UPDATE ON mental_health_treatment_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mental_health_progress_notes_updated_at BEFORE UPDATE ON mental_health_progress_notes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patient_cohorts_updated_at BEFORE UPDATE ON patient_cohorts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quality_measures_updated_at BEFORE UPDATE ON quality_measures
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_care_management_programs_updated_at BEFORE UPDATE ON care_management_programs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_social_determinants_updated_at BEFORE UPDATE ON social_determinants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Audit triggers for sensitive data
CREATE TRIGGER audit_genetic_tests AFTER INSERT OR UPDATE OR DELETE ON genetic_tests
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_genetic_variants AFTER INSERT OR UPDATE OR DELETE ON genetic_variants
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_mental_health_assessments AFTER INSERT OR UPDATE OR DELETE ON mental_health_assessments
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_radiology_reports AFTER INSERT OR UPDATE OR DELETE ON radiology_reports
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

-- Function to calculate cohort membership automatically
CREATE OR REPLACE FUNCTION update_cohort_memberships()
RETURNS INTEGER AS $$
DECLARE
    cohort_record RECORD;
    updated_count INTEGER := 0;
BEGIN
    -- Process each dynamic cohort
    FOR cohort_record IN 
        SELECT id, inclusion_criteria, exclusion_criteria 
        FROM patient_cohorts 
        WHERE is_dynamic = true
    LOOP
        -- This is a simplified example - real implementation would parse JSON criteria
        -- and execute complex queries to determine membership
        
        UPDATE patient_cohorts 
        SET last_updated = CURRENT_TIMESTAMP,
            patient_count = (
                SELECT COUNT(*) 
                FROM cohort_memberships 
                WHERE cohort_id = cohort_record.id 
                AND status = 'active'
            )
        WHERE id = cohort_record.id;
        
        updated_count := updated_count + 1;
    END LOOP;
    
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate quality measures
CREATE OR REPLACE FUNCTION calculate_quality_measure(
    p_measure_id UUID,
    p_cohort_id UUID,
    p_period_start DATE,
    p_period_end DATE
)
RETURNS UUID AS $$
DECLARE
    result_id UUID;
    numerator INTEGER;
    denominator INTEGER;
    calculated_rate DECIMAL(5,2);
    measure_record RECORD;
BEGIN
    -- Get measure definition
    SELECT * INTO measure_record FROM quality_measures WHERE id = p_measure_id;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Quality measure not found';
    END IF;
    
    -- This is a simplified example - real implementation would parse
    -- the numerator and denominator definitions and execute appropriate queries
    
    -- Placeholder calculation
    numerator := 50;
    denominator := 100;
    calculated_rate := (numerator::DECIMAL / denominator::DECIMAL) * 100;
    
    -- Insert result
    INSERT INTO quality_measure_results (
        measure_id,
        cohort_id,
        reporting_period_start,
        reporting_period_end,
        numerator_count,
        denominator_count,
        rate,
        target_met
    ) VALUES (
        p_measure_id,
        p_cohort_id,
        p_period_start,
        p_period_end,
        numerator,
        denominator,
        calculated_rate,
        calculated_rate >= measure_record.target_value
    ) RETURNING id INTO result_id;
    
    RETURN result_id;
END;
$$ LANGUAGE plpgsql;

-- Enable RLS on new tables
ALTER TABLE genetic_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE genetic_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacogenomic_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dicom_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE dicom_series ENABLE ROW LEVEL SECURITY;
ALTER TABLE radiology_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE image_ai_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_treatment_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE mental_health_progress_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_cohorts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cohort_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE quality_measures ENABLE ROW LEVEL SECURITY;
ALTER TABLE quality_measure_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE care_management_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_determinants ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies
CREATE POLICY "Medical staff can access genetic data" ON genetic_tests
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Radiologists can access DICOM studies" ON dicom_studies
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Mental health providers can access assessments" ON mental_health_assessments
    FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Authorized users can access population health data" ON patient_cohorts
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Quality managers can access quality measures" ON quality_measures
    FOR ALL USING (auth.role() = 'authenticated');