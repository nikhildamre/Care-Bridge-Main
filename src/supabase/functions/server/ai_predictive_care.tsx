// CareBridge AI & Predictive Care API Endpoints
// Comprehensive AI/ML and clinical decision support functionality

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

export const aiPredictiveCareHandlers = {
  // Clinical Decision Support
  async getCDSRules(req: Request): Promise<Response> {
    try {
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      const url = new URL(req.url);
      const category = url.searchParams.get('category');
      const isActive = url.searchParams.get('active') !== 'false';

      let query = supabase
        .from('cds_rules')
        .select(`
          *,
          created_by_profile:user_profiles!cds_rules_created_by_fkey(
            first_name, last_name, role_id
          )
        `)
        .eq('is_active', isActive);

      if (category) {
        query = query.eq('category', category);
      }

      const { data, error } = await query.order('priority', { ascending: false });

      if (error) throw error;

      return new Response(JSON.stringify({
        success: true,
        data: data || [],
        total: data?.length || 0
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  async evaluateCDSRules(req: Request): Promise<Response> {
    try {
      const { patientId, context, triggerType } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Get active CDS rules
      const { data: rules, error: rulesError } = await supabase
        .from('cds_rules')
        .select('*')
        .eq('is_active', true)
        .eq('category', triggerType);

      if (rulesError) throw rulesError;

      const triggeredRules = [];
      const newAlerts = [];

      // Evaluate each rule (simplified logic)
      for (const rule of rules || []) {
        const shouldTrigger = await evaluateRuleCondition(rule, patientId, context, supabase);
        
        if (shouldTrigger) {
          triggeredRules.push(rule);

          // Create alert if action type is alert
          if (rule.action_type === 'alert') {
            const alertData = {
              patient_id: patientId,
              alert_type: rule.rule_name,
              severity: rule.priority >= 8 ? 'critical' : rule.priority >= 6 ? 'urgent' : 'warning',
              title: `CDS Alert: ${rule.rule_name}`,
              message: rule.action_payload.message || `Clinical decision support recommendation triggered.`,
              cds_rule_id: rule.id,
              metadata: {
                context,
                rule_details: rule.action_payload
              }
            };

            const { data: alert, error: alertError } = await supabase
              .from('predictive_alerts')
              .insert(alertData)
              .select()
              .single();

            if (!alertError) {
              newAlerts.push(alert);
            }
          }
        }
      }

      return new Response(JSON.stringify({
        success: true,
        triggeredRules,
        newAlerts,
        evaluation: {
          rulesEvaluated: rules?.length || 0,
          rulesTriggered: triggeredRules.length,
          alertsCreated: newAlerts.length
        }
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // Risk Prediction and Scoring
  async calculateRiskScores(req: Request): Promise<Response> {
    try {
      const { patientId, riskTypes } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      const riskScores = [];

      // Get patient data for risk calculation
      const { data: patient, error: patientError } = await supabase
        .from('patients')
        .select(`
          *,
          vitals(*),
          conditions(*),
          medications(*),
          allergies(*)
        `)
        .eq('id', patientId)
        .single();

      if (patientError) throw patientError;

      // Calculate each requested risk type
      for (const riskType of riskTypes || ['sepsis', 'readmission', 'falls']) {
        const riskScore = await calculatePatientRiskScore(patient, riskType, supabase);
        riskScores.push(riskScore);

        // Save risk score
        await supabase.from('patient_risk_scores').insert({
          patient_id: patientId,
          model_id: riskScore.modelId,
          risk_type: riskType,
          risk_score: riskScore.score,
          confidence: riskScore.confidence,
          contributing_factors: riskScore.factors,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
        });
      }

      return new Response(JSON.stringify({
        success: true,
        patientId,
        riskScores,
        calculatedAt: new Date().toISOString()
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // Drug Interaction Checking
  async checkDrugInteractions(req: Request): Promise<Response> {
    try {
      const { medications, patientId } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      const interactions = [];
      const recommendations = [];

      // Check each medication pair for interactions
      for (let i = 0; i < medications.length; i++) {
        for (let j = i + 1; j < medications.length; j++) {
          const drugA = medications[i];
          const drugB = medications[j];

          const { data: interaction } = await supabase
            .from('drug_interactions')
            .select('*')
            .or(`and(drug_a_name.ilike.%${drugA}%,drug_b_name.ilike.%${drugB}%),and(drug_a_name.ilike.%${drugB}%,drug_b_name.ilike.%${drugA}%)`)
            .eq('is_active', true)
            .single();

          if (interaction) {
            interactions.push({
              drugA,
              drugB,
              interaction,
              severity: interaction.interaction_type,
              clinicalEffects: interaction.clinical_effects,
              management: interaction.management_recommendations
            });
          }
        }
      }

      // Generate dosing recommendations if patient provided
      if (patientId) {
        for (const medication of medications) {
          const recommendation = await generateDosingRecommendation(patientId, medication, supabase);
          if (recommendation) {
            recommendations.push(recommendation);
          }
        }
      }

      return new Response(JSON.stringify({
        success: true,
        interactions,
        recommendations,
        summary: {
          medicationsChecked: medications.length,
          interactionsFound: interactions.length,
          recommendationsGenerated: recommendations.length,
          highSeverityInteractions: interactions.filter(i => i.interaction.interaction_type === 'major' || i.interaction.interaction_type === 'contraindicated').length
        }
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // Voice Transcription and AI Documentation
  async processVoiceTranscription(req: Request): Promise<Response> {
    try {
      const formData = await req.formData();
      const audioFile = formData.get('audio') as File;
      const patientId = formData.get('patientId') as string;
      const userId = formData.get('userId') as string;
      const sessionId = formData.get('sessionId') as string;

      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // In a real implementation, you would:
      // 1. Upload audio file to storage
      // 2. Send to speech-to-text service (AWS Transcribe, Google Speech-to-Text, etc.)
      // 3. Get transcription result

      // Simulated transcription result
      const mockTranscription = {
        raw_transcript: "Patient presents with chest pain, shortness of breath. Vital signs stable. Blood pressure 120 over 80. Heart rate 75. Recommending EKG and chest X-ray.",
        confidence_score: 0.92,
        duration_seconds: 45
      };

      // Save transcription
      const { data: transcription, error: transcriptionError } = await supabase
        .from('voice_transcriptions')
        .insert({
          user_id: userId,
          patient_id: patientId,
          session_id: sessionId,
          raw_transcript: mockTranscription.raw_transcript,
          cleaned_transcript: mockTranscription.raw_transcript, // Would be cleaned by NLP
          confidence_score: mockTranscription.confidence_score,
          duration_seconds: mockTranscription.duration_seconds,
          transcription_model: 'mock-whisper-v1'
        })
        .select()
        .single();

      if (transcriptionError) throw transcriptionError;

      // Generate structured clinical note
      const structuredNote = await generateStructuredNote(mockTranscription.raw_transcript);

      const { data: aiNote, error: noteError } = await supabase
        .from('ai_generated_notes')
        .insert({
          transcription_id: transcription.id,
          patient_id: patientId,
          provider_id: userId,
          note_type: 'soap',
          structured_content: structuredNote,
          confidence_score: 0.88,
          ai_model_version: 'gpt-4-medical-v1'
        })
        .select()
        .single();

      if (noteError) throw noteError;

      return new Response(JSON.stringify({
        success: true,
        transcription,
        structuredNote: aiNote,
        processingTime: '2.3s'
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // Predictive Alerts Management
  async getPredictiveAlerts(req: Request): Promise<Response> {
    try {
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      const url = new URL(req.url);
      const patientId = url.searchParams.get('patientId');
      const severity = url.searchParams.get('severity');
      const isActive = url.searchParams.get('active') !== 'false';
      const limit = parseInt(url.searchParams.get('limit') || '50');

      let query = supabase
        .from('predictive_alerts')
        .select(`
          *,
          patient:patients(first_name, last_name, mrn),
          model:ai_models(name, model_type),
          risk_score:patient_risk_scores(risk_score, confidence)
        `)
        .eq('is_active', isActive)
        .order('triggered_at', { ascending: false })
        .limit(limit);

      if (patientId) {
        query = query.eq('patient_id', patientId);
      }

      if (severity) {
        query = query.eq('severity', severity);
      }

      const { data, error } = await query;

      if (error) throw error;

      return new Response(JSON.stringify({
        success: true,
        alerts: data || [],
        total: data?.length || 0
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  async acknowledgeAlert(req: Request): Promise<Response> {
    try {
      const { alertId, userId, notes } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      const { data, error } = await supabase
        .from('predictive_alerts')
        .update({
          acknowledged_by: userId,
          acknowledged_at: new Date().toISOString(),
          resolution_notes: notes
        })
        .eq('id', alertId)
        .select()
        .single();

      if (error) throw error;

      return new Response(JSON.stringify({
        success: true,
        alert: data
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // AI Model Management
  async getAIModels(req: Request): Promise<Response> {
    try {
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      const url = new URL(req.url);
      const modelType = url.searchParams.get('type');
      const status = url.searchParams.get('status') || 'active';

      let query = supabase
        .from('ai_models')
        .select('*')
        .eq('status', status)
        .order('created_at', { ascending: false });

      if (modelType) {
        query = query.eq('model_type', modelType);
      }

      const { data, error } = await query;

      if (error) throw error;

      return new Response(JSON.stringify({
        success: true,
        models: data || []
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }
};

// Helper Functions
async function evaluateRuleCondition(rule: any, patientId: string, context: any, supabase: any): Promise<boolean> {
  // Simplified rule evaluation logic
  // In a real implementation, this would parse complex JSON conditions
  
  try {
    const criteria = rule.condition_criteria;
    
    // Example: Drug interaction rule
    if (criteria.type === 'drug_interaction' && context.medications) {
      return context.medications.some((med: string) => 
        criteria.contraindicated_drugs?.includes(med)
      );
    }
    
    // Example: Vital signs threshold rule
    if (criteria.type === 'vitals_threshold' && context.vitals) {
      const vital = context.vitals.find((v: any) => v.vital_type === criteria.vital_type);
      if (vital) {
        return vital.value_numeric > criteria.threshold_high || vital.value_numeric < criteria.threshold_low;
      }
    }
    
    // Example: Risk score rule
    if (criteria.type === 'risk_score') {
      const { data: riskScore } = await supabase
        .from('patient_risk_scores')
        .select('risk_score')
        .eq('patient_id', patientId)
        .eq('risk_type', criteria.risk_type)
        .order('calculated_at', { ascending: false })
        .limit(1)
        .single();
      
      return riskScore && riskScore.risk_score >= criteria.threshold;
    }
    
    return false;
  } catch (error) {
    console.error('Rule evaluation error:', error);
    return false;
  }
}

async function calculatePatientRiskScore(patient: any, riskType: string, supabase: any): Promise<any> {
  // Simplified risk calculation
  // In a real implementation, this would use trained ML models
  
  let score = 0.1; // Base risk
  let factors = [];
  let confidence = 'medium';
  
  // Age factor
  const age = new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear();
  if (age > 65) {
    score += 0.2;
    factors.push({ factor: 'age', value: age, contribution: 0.2 });
  }
  
  // Comorbidities
  if (patient.conditions?.length > 3) {
    score += 0.3;
    factors.push({ factor: 'multiple_comorbidities', value: patient.conditions.length, contribution: 0.3 });
  }
  
  // Recent vitals abnormalities
  const recentAbnormalVitals = patient.vitals?.filter((v: any) => 
    v.status === 'abnormal' || v.status === 'critical'
  ).length || 0;
  
  if (recentAbnormalVitals > 0) {
    score += 0.1 * recentAbnormalVitals;
    factors.push({ factor: 'abnormal_vitals', value: recentAbnormalVitals, contribution: 0.1 * recentAbnormalVitals });
  }
  
  // Risk type specific adjustments
  switch (riskType) {
    case 'sepsis':
      if (patient.vitals?.some((v: any) => v.vital_type === 'temperature' && v.value_numeric > 38.3)) {
        score += 0.4;
        factors.push({ factor: 'fever', value: 'present', contribution: 0.4 });
      }
      break;
    case 'falls':
      if (patient.medications?.some((m: any) => m.medication_name.toLowerCase().includes('sedative'))) {
        score += 0.3;
        factors.push({ factor: 'sedative_medication', value: 'present', contribution: 0.3 });
      }
      break;
    case 'readmission':
      // Length of stay factor would be calculated here
      break;
  }
  
  // Cap at 1.0
  score = Math.min(score, 1.0);
  
  // Determine confidence based on data availability
  if (patient.vitals?.length > 5 && patient.conditions?.length > 0) {
    confidence = 'high';
  } else if (patient.vitals?.length > 2) {
    confidence = 'medium';
  } else {
    confidence = 'low';
  }
  
  return {
    score,
    confidence,
    factors,
    modelId: `mock-${riskType}-model-v1`
  };
}

async function generateDosingRecommendation(patientId: string, medication: string, supabase: any): Promise<any> {
  // Get patient factors for dosing
  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', patientId)
    .single();
  
  if (!patient) return null;
  
  // Simplified dosing logic
  const age = new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear();
  let recommendation = null;
  
  // Example: Adjust for elderly patients
  if (age > 65 && medication.toLowerCase().includes('warfarin')) {
    recommendation = {
      medication_name: medication,
      current_dosage: '5mg daily',
      recommended_dosage: '2.5mg daily',
      reasoning: 'Reduced dosage recommended for elderly patients due to increased bleeding risk and slower metabolism.',
      confidence_score: 0.85,
      patient_factors: {
        age: age,
        elderly: true
      }
    };
  }
  
  return recommendation;
}

async function generateStructuredNote(transcript: string): Promise<any> {
  // Simplified NLP processing
  // In a real implementation, this would use advanced NLP models
  
  return {
    soap: {
      subjective: extractSubjective(transcript),
      objective: extractObjective(transcript),
      assessment: extractAssessment(transcript),
      plan: extractPlan(transcript)
    },
    extracted_entities: {
      symptoms: ['chest pain', 'shortness of breath'],
      vital_signs: [
        { type: 'blood_pressure', value: '120/80' },
        { type: 'heart_rate', value: '75' }
      ],
      orders: ['EKG', 'chest X-ray']
    },
    confidence_scores: {
      overall: 0.88,
      subjective: 0.92,
      objective: 0.95,
      assessment: 0.82,
      plan: 0.85
    }
  };
}

function extractSubjective(transcript: string): string {
  // Simplified extraction
  if (transcript.includes('presents with')) {
    const match = transcript.match(/presents with ([^.]*)/);
    return match ? match[1] : 'Patient complaint documented.';
  }
  return 'Patient presents with chief complaint as documented.';
}

function extractObjective(transcript: string): string {
  const vitals = [];
  if (transcript.includes('blood pressure')) {
    const bpMatch = transcript.match(/blood pressure (\d+\/?\d*)/);
    if (bpMatch) vitals.push(`BP: ${bpMatch[1]}`);
  }
  if (transcript.includes('heart rate')) {
    const hrMatch = transcript.match(/heart rate (\d+)/);
    if (hrMatch) vitals.push(`HR: ${hrMatch[1]}`);
  }
  
  return vitals.length > 0 ? `Vital signs: ${vitals.join(', ')}` : 'Physical examination findings documented.';
}

function extractAssessment(transcript: string): string {
  return 'Clinical assessment based on presentation and examination findings.';
}

function extractPlan(transcript: string): string {
  const orders = [];
  if (transcript.toLowerCase().includes('ekg')) orders.push('EKG');
  if (transcript.toLowerCase().includes('x-ray')) orders.push('Chest X-ray');
  
  return orders.length > 0 ? `Plan: ${orders.join(', ')}` : 'Treatment plan as discussed.';
}