-- CareBridge Business Intelligence & Analytics Schema
-- Migration 011: Advanced Analytics, Predictive Modeling, Cost Analysis

-- Business Intelligence and Analytics
CREATE TYPE dashboard_type AS ENUM ('executive', 'clinical', 'financial', 'operational', 'quality', 'research');
CREATE TYPE metric_type AS ENUM ('count', 'percentage', 'average', 'sum', 'ratio', 'rate', 'score');
CREATE TYPE trend_direction AS ENUM ('increasing', 'decreasing', 'stable', 'volatile');
CREATE TYPE benchmark_type AS ENUM ('internal_historical', 'peer_group', 'national', 'international', 'best_practice');

-- Executive Dashboards and KPIs
CREATE TABLE executive_kpis (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    kpi_name VARCHAR(200) NOT NULL,
    kpi_category VARCHAR(100) NOT NULL, -- financial, quality, operational, patient_satisfaction
    description TEXT,
    metric_type metric_type NOT NULL,
    calculation_formula TEXT NOT NULL,
    data_sources TEXT[], -- Which tables/views are used
    target_value DECIMAL(15,4),
    target_threshold_green DECIMAL(15,4),
    target_threshold_yellow DECIMAL(15,4),
    target_threshold_red DECIMAL(15,4),
    unit_of_measure VARCHAR(50),
    reporting_frequency VARCHAR(50), -- daily, weekly, monthly, quarterly, annually
    responsible_department VARCHAR(100),
    last_calculated TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- KPI Historical Values
CREATE TABLE kpi_values (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    kpi_id UUID REFERENCES executive_kpis(id) ON DELETE CASCADE,
    reporting_period_start DATE NOT NULL,
    reporting_period_end DATE NOT NULL,
    actual_value DECIMAL(15,4) NOT NULL,
    target_value DECIMAL(15,4),
    variance_from_target DECIMAL(15,4),
    variance_percentage DECIMAL(5,2),
    performance_status VARCHAR(20), -- green, yellow, red
    trend_direction trend_direction,
    period_over_period_change DECIMAL(15,4),
    period_over_period_percentage DECIMAL(5,2),
    contributing_factors JSONB,
    data_quality_score DECIMAL(3,2) DEFAULT 1.0,
    calculation_details JSONB, -- How the value was calculated
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    calculated_by UUID REFERENCES user_profiles(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Cost Analysis and Financial Analytics
CREATE TABLE cost_centers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    cost_center_code VARCHAR(50) UNIQUE NOT NULL,
    cost_center_name VARCHAR(200) NOT NULL,
    department VARCHAR(100),
    cost_center_type VARCHAR(100), -- direct_care, overhead, administration, etc.
    parent_cost_center_id UUID REFERENCES cost_centers(id),
    manager_id UUID REFERENCES user_profiles(id),
    budget_annual DECIMAL(15,2),
    budget_quarterly DECIMAL(15,2),
    budget_monthly DECIMAL(15,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Detailed Cost Tracking
CREATE TABLE cost_transactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    cost_center_id UUID REFERENCES cost_centers(id),
    transaction_date DATE NOT NULL,
    transaction_type VARCHAR(100) NOT NULL, -- labor, supplies, equipment, overhead
    category VARCHAR(100), -- nursing, pharmacy, lab, radiology, etc.
    subcategory VARCHAR(100),
    amount DECIMAL(12,2) NOT NULL,
    quantity DECIMAL(10,3),
    unit_cost DECIMAL(10,2),
    unit_of_measure VARCHAR(50),
    vendor VARCHAR(200),
    reference_number VARCHAR(100),
    patient_id UUID REFERENCES patients(id), -- If patient-specific
    service_line VARCHAR(100),
    drg_code VARCHAR(20), -- Diagnosis Related Group
    cpt_code VARCHAR(20), -- Current Procedural Terminology
    icd_code VARCHAR(20), -- International Classification of Diseases
    allocated_amount DECIMAL(12,2), -- After allocation rules
    allocation_method VARCHAR(100),
    description TEXT,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Patient Episode Costing
CREATE TABLE patient_episodes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
    episode_start_date DATE NOT NULL,
    episode_end_date DATE,
    admission_type VARCHAR(100), -- emergency, elective, observation, etc.
    discharge_disposition VARCHAR(100),
    primary_diagnosis_code VARCHAR(20),
    primary_diagnosis_description TEXT,
    secondary_diagnoses TEXT[],
    drg_code VARCHAR(20),
    drg_weight DECIMAL(6,4),
    severity_of_illness INTEGER, -- 1-4 scale
    risk_of_mortality INTEGER, -- 1-4 scale
    length_of_stay INTEGER,
    total_charges DECIMAL(12,2),
    total_costs DECIMAL(12,2),
    total_payments DECIMAL(12,2),
    margin DECIMAL(12,2), -- payments - costs
    margin_percentage DECIMAL(5,2),
    case_mix_index DECIMAL(6,4),
    attending_physician_id UUID REFERENCES user_profiles(id),
    service_line VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Predictive Modeling Framework
CREATE TABLE predictive_models (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    model_name VARCHAR(200) NOT NULL,
    model_type VARCHAR(100) NOT NULL, -- regression, classification, time_series, clustering
    prediction_target VARCHAR(200) NOT NULL, -- What we're predicting
    prediction_horizon VARCHAR(100), -- 24_hours, 7_days, 30_days, etc.
    algorithm VARCHAR(100), -- random_forest, neural_network, logistic_regression, etc.
    feature_columns JSONB NOT NULL, -- Input features and their weights
    training_data_size INTEGER,
    validation_method VARCHAR(100), -- cross_validation, hold_out, time_series_split
    performance_metrics JSONB, -- accuracy, precision, recall, rmse, etc.
    model_parameters JSONB, -- Hyperparameters
    last_trained TIMESTAMP WITH TIME ZONE,
    training_frequency VARCHAR(100), -- daily, weekly, monthly
    deployment_status VARCHAR(50) DEFAULT 'development', -- development, testing, production, retired
    model_file_path TEXT, -- Path to serialized model
    explanation_method VARCHAR(100), -- SHAP, LIME, feature_importance
    bias_assessment JSONB, -- Fairness metrics across different groups
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Model Predictions and Results
CREATE TABLE model_predictions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    model_id UUID REFERENCES predictive_models(id),
    patient_id UUID REFERENCES patients(id),
    prediction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    prediction_value DECIMAL(10,6), -- The predicted value/probability
    prediction_category VARCHAR(100), -- For classification models
    confidence_interval_lower DECIMAL(10,6),
    confidence_interval_upper DECIMAL(10,6),
    feature_values JSONB, -- Input feature values used for prediction
    feature_importance JSONB, -- Which features contributed most
    explanation TEXT, -- Human-readable explanation
    actual_outcome DECIMAL(10,6), -- Actual result (filled in later)
    actual_outcome_date TIMESTAMP WITH TIME ZONE,
    prediction_accuracy DECIMAL(5,4), -- How accurate this prediction was
    model_version VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Benchmarking and Comparative Analytics
CREATE TABLE benchmark_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    benchmark_name VARCHAR(200) NOT NULL,
    benchmark_type benchmark_type NOT NULL,
    metric_name VARCHAR(200) NOT NULL,
    measurement_period_start DATE NOT NULL,
    measurement_period_end DATE NOT NULL,
    benchmark_value DECIMAL(15,4) NOT NULL,
    percentile_rank DECIMAL(5,2), -- Where we rank (0-100)
    peer_group_definition TEXT,
    data_source VARCHAR(200), -- CMS, Leapfrog, AHRQ, etc.
    methodology TEXT,
    sample_size INTEGER,
    confidence_level DECIMAL(3,2),
    margin_of_error DECIMAL(5,4),
    risk_adjustment_method TEXT,
    exclusion_criteria TEXT,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Our Performance vs Benchmarks
CREATE TABLE benchmark_comparisons (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    benchmark_id UUID REFERENCES benchmark_data(id),
    our_value DECIMAL(15,4) NOT NULL,
    benchmark_value DECIMAL(15,4) NOT NULL,
    variance DECIMAL(15,4) NOT NULL, -- our_value - benchmark_value
    variance_percentage DECIMAL(5,2),
    performance_category VARCHAR(50), -- significantly_better, better, average, worse, significantly_worse
    statistical_significance DECIMAL(5,4), -- p-value
    action_required BOOLEAN DEFAULT false,
    improvement_opportunity TEXT,
    measurement_period_start DATE NOT NULL,
    measurement_period_end DATE NOT NULL,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    calculated_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Population Health Analytics
CREATE TABLE population_health_metrics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    metric_name VARCHAR(200) NOT NULL,
    cohort_id UUID REFERENCES patient_cohorts(id),
    measurement_period_start DATE NOT NULL,
    measurement_period_end DATE NOT NULL,
    numerator INTEGER NOT NULL,
    denominator INTEGER NOT NULL,
    rate DECIMAL(8,4) NOT NULL, -- Per 1000 or 100,000 depending on metric
    rate_per VARCHAR(20) DEFAULT '1000', -- 100, 1000, 10000, 100000
    confidence_interval_lower DECIMAL(8,4),
    confidence_interval_upper DECIMAL(8,4),
    age_adjusted_rate DECIMAL(8,4),
    standardization_population VARCHAR(100), -- US_2010, WHO_2000, etc.
    stratification_data JSONB, -- Breakdown by age, gender, race, etc.
    geographic_breakdown JSONB, -- By zip code, county, etc.
    trend_analysis JSONB, -- Comparison to previous periods
    risk_factors JSONB, -- Associated risk factors
    interventions_in_place TEXT[],
    data_quality_assessment JSONB,
    calculated_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Advanced Analytics Dashboards
CREATE TABLE analytics_dashboards (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    dashboard_name VARCHAR(200) NOT NULL,
    dashboard_type dashboard_type NOT NULL,
    description TEXT,
    target_audience VARCHAR(100), -- executives, department_heads, clinicians, etc.
    refresh_frequency VARCHAR(100), -- real_time, hourly, daily, weekly
    last_refreshed TIMESTAMP WITH TIME ZONE,
    widget_configuration JSONB NOT NULL, -- Dashboard layout and widgets
    data_sources JSONB NOT NULL, -- Which tables/views feed this dashboard
    filters JSONB, -- Available filter options
    drill_down_capabilities JSONB, -- What users can drill down into
    export_formats TEXT[], -- pdf, excel, csv, etc.
    sharing_permissions JSONB, -- Who can view/edit
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User Dashboard Preferences
CREATE TABLE dashboard_user_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
    dashboard_id UUID REFERENCES analytics_dashboards(id) ON DELETE CASCADE,
    custom_layout JSONB, -- User's customized layout
    favorite_widgets TEXT[],
    default_filters JSONB,
    default_date_range VARCHAR(100),
    refresh_preferences JSONB,
    notification_preferences JSONB, -- When to get alerts about changes
    last_accessed TIMESTAMP WITH TIME ZONE,
    access_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, dashboard_id)
);

-- Research and Clinical Trials Analytics
CREATE TABLE research_studies (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    study_name VARCHAR(300) NOT NULL,
    study_type VARCHAR(100), -- randomized_controlled, observational, retrospective, etc.
    principal_investigator_id UUID REFERENCES user_profiles(id),
    study_phase VARCHAR(50), -- Phase I, II, III, IV
    study_status VARCHAR(100), -- planning, recruiting, active, completed, terminated
    enrollment_target INTEGER,
    enrollment_actual INTEGER,
    inclusion_criteria JSONB,
    exclusion_criteria JSONB,
    primary_endpoints JSONB,
    secondary_endpoints JSONB,
    study_start_date DATE,
    study_end_date DATE,
    irb_approval_number VARCHAR(100),
    irb_approval_date DATE,
    funding_source VARCHAR(200),
    study_sponsor VARCHAR(200),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Study Enrollment and Outcomes
CREATE TABLE research_participants (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    study_id UUID REFERENCES research_studies(id),
    patient_id UUID REFERENCES patients(id),
    participant_id VARCHAR(100), -- De-identified study ID
    enrollment_date DATE NOT NULL,
    randomization_arm VARCHAR(100),
    consent_date DATE,
    consent_version VARCHAR(50),
    baseline_data JSONB,
    follow_up_schedule JSONB,
    completion_status VARCHAR(100), -- active, completed, withdrawn, lost_to_followup
    withdrawal_date DATE,
    withdrawal_reason TEXT,
    primary_outcome_achieved BOOLEAN,
    primary_outcome_value DECIMAL(10,4),
    secondary_outcomes JSONB,
    adverse_events JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create materialized views for common analytics queries
CREATE MATERIALIZED VIEW mv_monthly_financial_summary AS
SELECT 
    date_trunc('month', transaction_date) as month,
    cost_center_id,
    cc.cost_center_name,
    cc.department,
    transaction_type,
    SUM(amount) as total_amount,
    COUNT(*) as transaction_count,
    AVG(amount) as average_amount
FROM cost_transactions ct
JOIN cost_centers cc ON ct.cost_center_id = cc.id
WHERE transaction_date >= CURRENT_DATE - INTERVAL '2 years'
GROUP BY 1, 2, 3, 4, 5;

CREATE MATERIALIZED VIEW mv_patient_episode_summary AS
SELECT 
    date_trunc('month', episode_start_date) as month,
    service_line,
    drg_code,
    COUNT(*) as episode_count,
    AVG(length_of_stay) as avg_los,
    AVG(total_costs) as avg_cost,
    AVG(total_payments) as avg_payment,
    AVG(margin_percentage) as avg_margin_pct,
    SUM(total_costs) as total_costs,
    SUM(total_payments) as total_payments,
    SUM(margin) as total_margin
FROM patient_episodes
WHERE episode_start_date >= CURRENT_DATE - INTERVAL '2 years'
GROUP BY 1, 2, 3;

-- Create indexes for performance
CREATE INDEX idx_kpi_values_kpi ON kpi_values(kpi_id);
CREATE INDEX idx_kpi_values_period ON kpi_values(reporting_period_start, reporting_period_end);
CREATE INDEX idx_cost_transactions_cost_center ON cost_transactions(cost_center_id);
CREATE INDEX idx_cost_transactions_date ON cost_transactions(transaction_date);
CREATE INDEX idx_cost_transactions_patient ON cost_transactions(patient_id);
CREATE INDEX idx_patient_episodes_patient ON patient_episodes(patient_id);
CREATE INDEX idx_patient_episodes_dates ON patient_episodes(episode_start_date, episode_end_date);
CREATE INDEX idx_patient_episodes_drg ON patient_episodes(drg_code);
CREATE INDEX idx_model_predictions_model ON model_predictions(model_id);
CREATE INDEX idx_model_predictions_patient ON model_predictions(patient_id);
CREATE INDEX idx_model_predictions_date ON model_predictions(prediction_date);
CREATE INDEX idx_benchmark_comparisons_benchmark ON benchmark_comparisons(benchmark_id);
CREATE INDEX idx_population_health_cohort ON population_health_metrics(cohort_id);
CREATE INDEX idx_population_health_period ON population_health_metrics(measurement_period_start, measurement_period_end);
CREATE INDEX idx_research_participants_study ON research_participants(study_id);

-- GIN indexes for JSONB fields
CREATE INDEX idx_kpi_values_factors ON kpi_values USING GIN (contributing_factors);
CREATE INDEX idx_predictive_models_features ON predictive_models USING GIN (feature_columns);
CREATE INDEX idx_model_predictions_features ON model_predictions USING GIN (feature_values);
CREATE INDEX idx_population_health_stratification ON population_health_metrics USING GIN (stratification_data);
CREATE INDEX idx_analytics_dashboards_config ON analytics_dashboards USING GIN (widget_configuration);

-- Apply updated_at triggers
CREATE TRIGGER update_executive_kpis_updated_at BEFORE UPDATE ON executive_kpis
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cost_centers_updated_at BEFORE UPDATE ON cost_centers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patient_episodes_updated_at BEFORE UPDATE ON patient_episodes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_predictive_models_updated_at BEFORE UPDATE ON predictive_models
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_analytics_dashboards_updated_at BEFORE UPDATE ON analytics_dashboards
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dashboard_user_preferences_updated_at BEFORE UPDATE ON dashboard_user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_research_studies_updated_at BEFORE UPDATE ON research_studies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_research_participants_updated_at BEFORE UPDATE ON research_participants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate KPI values
CREATE OR REPLACE FUNCTION calculate_kpi_value(
    p_kpi_id UUID,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS DECIMAL(15,4) AS $$
DECLARE
    kpi_record RECORD;
    calculated_value DECIMAL(15,4);
BEGIN
    -- Get KPI definition
    SELECT * INTO kpi_record FROM executive_kpis WHERE id = p_kpi_id;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'KPI not found';
    END IF;
    
    -- This is a simplified example - real implementation would parse
    -- the calculation_formula and execute appropriate queries
    
    CASE kpi_record.kpi_name
        WHEN 'Average Length of Stay' THEN
            SELECT AVG(length_of_stay) INTO calculated_value
            FROM patient_episodes
            WHERE episode_start_date BETWEEN p_start_date AND p_end_date;
            
        WHEN 'Patient Satisfaction Score' THEN
            calculated_value := 85.5; -- Placeholder
            
        WHEN 'Operating Margin %' THEN
            SELECT (SUM(total_payments) - SUM(total_costs)) / SUM(total_payments) * 100
            INTO calculated_value
            FROM patient_episodes
            WHERE episode_start_date BETWEEN p_start_date AND p_end_date;
            
        ELSE
            calculated_value := 0;
    END CASE;
    
    -- Insert the calculated value
    INSERT INTO kpi_values (
        kpi_id,
        reporting_period_start,
        reporting_period_end,
        actual_value,
        target_value,
        calculated_by
    ) VALUES (
        p_kpi_id,
        p_start_date,
        p_end_date,
        calculated_value,
        kpi_record.target_value,
        auth.uid()
    );
    
    RETURN calculated_value;
END;
$$ LANGUAGE plpgsql;

-- Function to refresh materialized views
CREATE OR REPLACE FUNCTION refresh_analytics_views()
RETURNS INTEGER AS $$
BEGIN
    REFRESH MATERIALIZED VIEW mv_monthly_financial_summary;
    REFRESH MATERIALIZED VIEW mv_patient_episode_summary;
    
    RETURN 1;
END;
$$ LANGUAGE plpgsql;

-- Function to generate predictive model features
CREATE OR REPLACE FUNCTION generate_model_features(
    p_patient_id UUID,
    p_prediction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
)
RETURNS JSONB AS $$
DECLARE
    features JSONB := '{}';
    age INTEGER;
    recent_vitals JSONB;
    lab_results JSONB;
BEGIN
    -- Calculate age
    SELECT EXTRACT(YEAR FROM AGE(p_prediction_date, date_of_birth)) 
    INTO age 
    FROM patients 
    WHERE id = p_patient_id;
    
    -- Get recent vitals (last 24 hours)
    SELECT json_agg(json_build_object(
        'vital_type', vital_type,
        'value', value_numeric,
        'status', status
    )) INTO recent_vitals
    FROM vitals
    WHERE patient_id = p_patient_id
    AND recorded_at >= p_prediction_date - INTERVAL '24 hours';
    
    -- Build feature set
    features := jsonb_build_object(
        'patient_age', age,
        'recent_vitals_count', COALESCE(jsonb_array_length(recent_vitals), 0),
        'recent_vitals', COALESCE(recent_vitals, '[]'::jsonb),
        'generated_at', p_prediction_date
    );
    
    RETURN features;
END;
$$ LANGUAGE plpgsql;

-- Enable RLS on new tables
ALTER TABLE executive_kpis ENABLE ROW LEVEL SECURITY;
ALTER TABLE kpi_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_episodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictive_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE benchmark_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE benchmark_comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE population_health_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_dashboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE dashboard_user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_participants ENABLE ROW LEVEL SECURITY;

-- Basic RLS policies
CREATE POLICY "Executives can view all KPIs" ON executive_kpis
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Finance staff can view cost data" ON cost_transactions
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authorized users can view analytics dashboards" ON analytics_dashboards
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can manage their own dashboard preferences" ON dashboard_user_preferences
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Research staff can access study data" ON research_studies
    FOR ALL USING (auth.role() = 'authenticated');