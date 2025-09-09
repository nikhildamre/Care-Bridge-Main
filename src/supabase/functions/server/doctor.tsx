import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

export function createDoctorRoutes(app: any) {
  // Get doctor's appointments
  app.get('/make-server-c5f7f431/doctor/appointments', async (c: any) => {
    try {
      const user = c.get('user');
      const { date, status, limit = 20, offset = 0 } = c.req.query();

      let query = supabase
        .from('appointments')
        .select(`
          *,
          patients (id, first_name, last_name, mrn, date_of_birth),
          doctors:user_profiles!appointments_doctor_id_fkey (first_name, last_name)
        `)
        .eq('doctor_id', user.id)
        .order('appointment_date', { ascending: true })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (date) {
        const startDate = new Date(date);
        const endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);
        query = query.gte('appointment_date', startDate.toISOString())
                    .lt('appointment_date', endDate.toISOString());
      }

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching doctor appointments:', error);
        return c.json({ error: 'Failed to fetch appointments' }, 500);
      }

      return c.json({ appointments: data || [] });
    } catch (error) {
      console.error('Doctor appointments endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Create medical encounter
  app.post('/make-server-c5f7f431/doctor/encounters', async (c: any) => {
    try {
      const encounterData = await c.req.json();
      const user = c.get('user');

      const encounter = {
        ...encounterData,
        doctor_id: user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('medical_encounters')
        .insert(encounter)
        .select(`
          *,
          patients (first_name, last_name, mrn),
          doctors:user_profiles!medical_encounters_doctor_id_fkey (first_name, last_name)
        `)
        .single();

      if (error) {
        console.error('Error creating medical encounter:', error);
        return c.json({ error: 'Failed to create encounter' }, 500);
      }

      // Create audit log
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'CREATE',
        resource_type: 'medical_encounter',
        resource_id: data.id,
        details: { patient_id: encounter.patient_id },
        timestamp: new Date().toISOString()
      });

      return c.json({ encounter: data });
    } catch (error) {
      console.error('Create encounter error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Get medical encounters
  app.get('/make-server-c5f7f431/doctor/encounters', async (c: any) => {
    try {
      const user = c.get('user');
      const { patient_id, date, limit = 20, offset = 0 } = c.req.query();

      let query = supabase
        .from('medical_encounters')
        .select(`
          *,
          patients (first_name, last_name, mrn, date_of_birth),
          doctors:user_profiles!medical_encounters_doctor_id_fkey (first_name, last_name)
        `)
        .eq('doctor_id', user.id)
        .order('encounter_date', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (patient_id) {
        query = query.eq('patient_id', patient_id);
      }

      if (date) {
        const startDate = new Date(date);
        const endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);
        query = query.gte('encounter_date', startDate.toISOString())
                    .lt('encounter_date', endDate.toISOString());
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching encounters:', error);
        return c.json({ error: 'Failed to fetch encounters' }, 500);
      }

      return c.json({ encounters: data || [] });
    } catch (error) {
      console.error('Encounters endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Create prescription
  app.post('/make-server-c5f7f431/doctor/prescriptions', async (c: any) => {
    try {
      const prescriptionData = await c.req.json();
      const user = c.get('user');

      const prescription = {
        ...prescriptionData,
        prescribed_by: user.id,
        created_at: new Date().toISOString(),
        status: 'active'
      };

      const { data, error } = await supabase
        .from('prescriptions')
        .insert(prescription)
        .select(`
          *,
          patients (first_name, last_name, mrn),
          prescribed_by:user_profiles!prescriptions_prescribed_by_fkey (first_name, last_name)
        `)
        .single();

      if (error) {
        console.error('Error creating prescription:', error);
        return c.json({ error: 'Failed to create prescription' }, 500);
      }

      // Create audit log
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'CREATE',
        resource_type: 'prescription',
        resource_id: data.id,
        details: { 
          patient_id: prescription.patient_id,
          medication: prescription.medication
        },
        timestamp: new Date().toISOString()
      });

      return c.json({ prescription: data });
    } catch (error) {
      console.error('Create prescription error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Get doctor's prescriptions
  app.get('/make-server-c5f7f431/doctor/prescriptions', async (c: any) => {
    try {
      const user = c.get('user');
      const { patient_id, status, limit = 20, offset = 0 } = c.req.query();

      let query = supabase
        .from('prescriptions')
        .select(`
          *,
          patients (first_name, last_name, mrn, date_of_birth),
          prescribed_by:user_profiles!prescriptions_prescribed_by_fkey (first_name, last_name)
        `)
        .eq('prescribed_by', user.id)
        .order('created_at', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (patient_id) {
        query = query.eq('patient_id', patient_id);
      }

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching prescriptions:', error);
        return c.json({ error: 'Failed to fetch prescriptions' }, 500);
      }

      return c.json({ prescriptions: data || [] });
    } catch (error) {
      console.error('Prescriptions endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Order lab tests
  app.post('/make-server-c5f7f431/doctor/lab-orders', async (c: any) => {
    try {
      const orderData = await c.req.json();
      const user = c.get('user');

      const labOrder = {
        ...orderData,
        ordered_by: user.id,
        order_date: new Date().toISOString(),
        status: 'pending'
      };

      const { data, error } = await supabase
        .from('lab_orders')
        .insert(labOrder)
        .select(`
          *,
          patients (first_name, last_name, mrn),
          ordered_by:user_profiles!lab_orders_ordered_by_fkey (first_name, last_name)
        `)
        .single();

      if (error) {
        console.error('Error creating lab order:', error);
        return c.json({ error: 'Failed to create lab order' }, 500);
      }

      // Create audit log
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'CREATE',
        resource_type: 'lab_order',
        resource_id: data.id,
        details: { 
          patient_id: labOrder.patient_id,
          tests: labOrder.tests
        },
        timestamp: new Date().toISOString()
      });

      return c.json({ lab_order: data });
    } catch (error) {
      console.error('Create lab order error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Get lab results for doctor's patients
  app.get('/make-server-c5f7f431/doctor/lab-results', async (c: any) => {
    try {
      const user = c.get('user');
      const { patient_id, status, limit = 20, offset = 0 } = c.req.query();

      let query = supabase
        .from('lab_results')
        .select(`
          *,
          patients (first_name, last_name, mrn),
          ordered_by:user_profiles!lab_results_ordered_by_fkey (first_name, last_name),
          reviewed_by:user_profiles!lab_results_reviewed_by_fkey (first_name, last_name)
        `)
        .eq('ordered_by', user.id)
        .order('result_date', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (patient_id) {
        query = query.eq('patient_id', patient_id);
      }

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching lab results:', error);
        return c.json({ error: 'Failed to fetch lab results' }, 500);
      }

      return c.json({ lab_results: data || [] });
    } catch (error) {
      console.error('Lab results endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Review and acknowledge lab results
  app.put('/make-server-c5f7f431/doctor/lab-results/:id/review', async (c: any) => {
    try {
      const resultId = c.req.param('id');
      const user = c.get('user');
      const { notes, critical_alert } = await c.req.json();

      const { data, error } = await supabase
        .from('lab_results')
        .update({
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
          review_notes: notes,
          status: 'reviewed',
          critical_alert
        })
        .eq('id', resultId)
        .select(`
          *,
          patients (first_name, last_name, mrn),
          reviewed_by:user_profiles!lab_results_reviewed_by_fkey (first_name, last_name)
        `)
        .single();

      if (error) {
        console.error('Error reviewing lab result:', error);
        return c.json({ error: 'Failed to review lab result' }, 500);
      }

      // Create audit log
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'UPDATE',
        resource_type: 'lab_result',
        resource_id: resultId,
        details: { 
          action: 'reviewed',
          critical_alert
        },
        timestamp: new Date().toISOString()
      });

      return c.json({ lab_result: data });
    } catch (error) {
      console.error('Review lab result error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Get doctor's patient list
  app.get('/make-server-c5f7f431/doctor/patients', async (c: any) => {
    try {
      const user = c.get('user');
      const { search, status, limit = 50, offset = 0 } = c.req.query();

      // Get patients that have appointments with this doctor or encounters
      let query = supabase
        .from('patients')
        .select(`
          *,
          recent_appointment:appointments!inner (
            id, appointment_date, status
          ),
          recent_encounter:medical_encounters (
            id, encounter_date, diagnosis
          )
        `)
        .or(`appointments.doctor_id.eq.${user.id},medical_encounters.doctor_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (search) {
        query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,mrn.ilike.%${search}%`);
      }

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching doctor patients:', error);
        return c.json({ error: 'Failed to fetch patients' }, 500);
      }

      return c.json({ patients: data || [] });
    } catch (error) {
      console.error('Doctor patients endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  console.log('✅ Doctor routes initialized successfully');
}