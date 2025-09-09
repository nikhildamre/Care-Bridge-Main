import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

interface AppointmentRequest {
  patient_id: string;
  doctor_id: string;
  receptionist_id: string;
  title: string;
  reason: string;
  start_time: string;
  end_time: string;
  duration: number;
  notes?: string;
  status?: string;
  insurance_verified?: boolean;
  copay?: number;
}

interface CheckInRequest {
  appointment_id: string;
  check_in_time: string;
  insurance_verified: boolean;
  copay_amount?: number;
  copay_paid: boolean;
  forms_completed: boolean;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
}

interface PatientRequest {
  first_name: string;
  last_name: string;
  phone: string;
  email?: string;
  date_of_birth: string;
  gender: string;
  address?: string;
  insurance_provider?: string;
  insurance_number?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  notes?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Get authorization header
    const authHeader = req.headers.get('Authorization');
    if (authHeader) {
      supabase.auth.setSession({
        access_token: authHeader.replace('Bearer ', ''),
        refresh_token: '',
      });
    }

    const url = new URL(req.url);
    const path = url.pathname;
    const method = req.method;

    console.log(`Receptionist API: ${method} ${path}`);

    // Parse request body if present
    let body = null;
    if (method !== 'GET' && method !== 'DELETE') {
      try {
        body = await req.json();
      } catch (error) {
        console.error('Error parsing request body:', error);
      }
    }

    // Route handlers
    switch (true) {
      // GET /appointments - List appointments with filters
      case path === '/appointments' && method === 'GET': {
        const dateParam = url.searchParams.get('date');
        const statusParam = url.searchParams.get('status');
        const doctorParam = url.searchParams.get('doctor_id');
        const patientParam = url.searchParams.get('patient_name');
        const pageParam = parseInt(url.searchParams.get('page') || '1');
        const limitParam = parseInt(url.searchParams.get('limit') || '50');

        let query = supabase
          .from('appointment_details')
          .select('*', { count: 'exact' })
          .order('start_time', { ascending: true });

        // Apply filters
        if (dateParam) {
          const startOfDay = new Date(dateParam);
          startOfDay.setHours(0, 0, 0, 0);
          const endOfDay = new Date(dateParam);
          endOfDay.setHours(23, 59, 59, 999);
          
          query = query
            .gte('start_time', startOfDay.toISOString())
            .lte('start_time', endOfDay.toISOString());
        }

        if (statusParam && statusParam !== 'all') {
          query = query.eq('status', statusParam);
        }

        if (doctorParam && doctorParam !== 'all') {
          query = query.eq('doctor_id', doctorParam);
        }

        if (patientParam) {
          query = query.ilike('patient_name', `%${patientParam}%`);
        }

        // Pagination
        const from = (pageParam - 1) * limitParam;
        const to = from + limitParam - 1;
        query = query.range(from, to);

        const { data, error, count } = await query;

        if (error) {
          console.error('Error fetching appointments:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            data: {
              appointments: data || [],
              total: count || 0,
              page: pageParam,
              limit: limitParam,
              totalPages: Math.ceil((count || 0) / limitParam)
            }
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /appointments - Create new appointment
      case path === '/appointments' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const appointmentData = body as AppointmentRequest;

        // Validate required fields
        const requiredFields = ['patient_id', 'doctor_id', 'receptionist_id', 'title', 'reason', 'start_time', 'end_time', 'duration'];
        for (const field of requiredFields) {
          if (!appointmentData[field as keyof AppointmentRequest]) {
            return new Response(
              JSON.stringify({ success: false, error: `Missing required field: ${field}` }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }

        // Check for conflicts using the database function
        const { data: conflicts, error: conflictError } = await supabase
          .rpc('get_appointment_conflicts', {
            doctor_uuid: appointmentData.doctor_id,
            start_timestamp: appointmentData.start_time,
            end_timestamp: appointmentData.end_time
          });

        if (conflictError) {
          console.error('Error checking conflicts:', conflictError);
          return new Response(
            JSON.stringify({ success: false, error: 'Failed to check appointment conflicts' }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        if (conflicts && conflicts.length > 0) {
          return new Response(
            JSON.stringify({
              success: false,
              error: 'Time slot conflicts with existing appointment',
              data: { conflicts }
            }),
            { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Create appointment
        const { data, error } = await supabase
          .from('appointments')
          .insert([{
            patient_id: appointmentData.patient_id,
            doctor_id: appointmentData.doctor_id,
            receptionist_id: appointmentData.receptionist_id,
            title: appointmentData.title,
            reason: appointmentData.reason,
            start_time: appointmentData.start_time,
            end_time: appointmentData.end_time,
            duration: appointmentData.duration,
            notes: appointmentData.notes,
            status: appointmentData.status || 'scheduled',
            insurance_verified: appointmentData.insurance_verified || false,
            copay: appointmentData.copay,
            reminder_sent: false
          }])
          .select(`
            *,
            patients (
              id,
              first_name,
              last_name,
              phone,
              email
            ),
            doctors:users!appointments_doctor_id_fkey (
              id,
              first_name,
              last_name,
              specialization
            )
          `)
          .single();

        if (error) {
          console.error('Error creating appointment:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { appointment: data } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // PUT /appointments/:id - Update appointment
      case path.startsWith('/appointments/') && method === 'PUT': {
        const appointmentId = path.split('/')[2];
        if (!appointmentId || !body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Appointment ID and request body are required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const updates = body as Partial<AppointmentRequest>;

        // If updating time, check for conflicts
        if (updates.start_time || updates.end_time) {
          const { data: existingAppointment } = await supabase
            .from('appointments')
            .select('doctor_id, start_time, end_time')
            .eq('id', appointmentId)
            .single();

          if (existingAppointment) {
            const { data: conflicts, error: conflictError } = await supabase
              .rpc('get_appointment_conflicts', {
                doctor_uuid: updates.doctor_id || existingAppointment.doctor_id,
                start_timestamp: updates.start_time || existingAppointment.start_time,
                end_timestamp: updates.end_time || existingAppointment.end_time,
                exclude_appointment_id: appointmentId
              });

            if (conflictError) {
              return new Response(
                JSON.stringify({ success: false, error: 'Failed to check appointment conflicts' }),
                { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
              );
            }

            if (conflicts && conflicts.length > 0) {
              return new Response(
                JSON.stringify({
                  success: false,
                  error: 'Time slot conflicts with existing appointment',
                  data: { conflicts }
                }),
                { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
              );
            }
          }
        }

        const { data, error } = await supabase
          .from('appointments')
          .update({
            ...updates,
            updated_at: new Date().toISOString()
          })
          .eq('id', appointmentId)
          .select(`
            *,
            patients (
              id,
              first_name,
              last_name,
              phone,
              email
            ),
            doctors:users!appointments_doctor_id_fkey (
              id,
              first_name,
              last_name,
              specialization
            )
          `)
          .single();

        if (error) {
          console.error('Error updating appointment:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { appointment: data } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // DELETE /appointments/:id - Cancel appointment
      case path.startsWith('/appointments/') && method === 'DELETE': {
        const appointmentId = path.split('/')[2];
        const reason = url.searchParams.get('reason');

        if (!appointmentId) {
          return new Response(
            JSON.stringify({ success: false, error: 'Appointment ID is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { data, error } = await supabase
          .from('appointments')
          .update({
            status: 'cancelled',
            notes: reason ? `Cancelled: ${reason}` : 'Cancelled',
            updated_at: new Date().toISOString()
          })
          .eq('id', appointmentId)
          .select()
          .single();

        if (error) {
          console.error('Error cancelling appointment:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { appointment: data } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /check-in - Check in patient
      case path === '/check-in' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const checkInData = body as CheckInRequest;

        // Validate required fields
        if (!checkInData.appointment_id) {
          return new Response(
            JSON.stringify({ success: false, error: 'appointment_id is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Update appointment status
        const { data: appointment, error: appointmentError } = await supabase
          .from('appointments')
          .update({
            status: 'checked-in',
            updated_at: new Date().toISOString()
          })
          .eq('id', checkInData.appointment_id)
          .select()
          .single();

        if (appointmentError) {
          console.error('Error updating appointment for check-in:', appointmentError);
          return new Response(
            JSON.stringify({ success: false, error: appointmentError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Create check-in record
        const { data: checkIn, error: checkInError } = await supabase
          .from('patient_check_ins')
          .insert([{
            appointment_id: checkInData.appointment_id,
            check_in_time: checkInData.check_in_time,
            insurance_verified: checkInData.insurance_verified,
            copay_amount: checkInData.copay_amount,
            copay_paid: checkInData.copay_paid,
            forms_completed: checkInData.forms_completed,
            emergency_contact_name: checkInData.emergency_contact_name,
            emergency_contact_phone: checkInData.emergency_contact_phone,
            notes: checkInData.notes
          }])
          .select()
          .single();

        if (checkInError) {
          console.error('Error creating check-in record:', checkInError);
          // Rollback appointment status change
          await supabase
            .from('appointments')
            .update({ status: 'confirmed' })
            .eq('id', checkInData.appointment_id);
          
          return new Response(
            JSON.stringify({ success: false, error: checkInError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { appointment, checkIn } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /dashboard-stats - Get dashboard statistics
      case path === '/dashboard-stats' && method === 'GET': {
        const dateParam = url.searchParams.get('date') || new Date().toISOString().split('T')[0];

        // Get appointments for the specified date
        const startOfDay = new Date(dateParam);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(dateParam);
        endOfDay.setHours(23, 59, 59, 999);

        const { data: appointments, error: appointmentsError } = await supabase
          .from('appointments')
          .select('*')
          .gte('start_time', startOfDay.toISOString())
          .lte('start_time', endOfDay.toISOString());

        if (appointmentsError) {
          console.error('Error fetching dashboard appointments:', appointmentsError);
          return new Response(
            JSON.stringify({ success: false, error: appointmentsError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Get check-ins for today
        const { data: checkIns, error: checkInsError } = await supabase
          .from('patient_check_ins')
          .select(`
            *,
            appointments (
              start_time
            )
          `)
          .gte('check_in_time', startOfDay.toISOString())
          .lte('check_in_time', endOfDay.toISOString());

        if (checkInsError) {
          console.error('Error fetching check-ins:', checkInsError);
          return new Response(
            JSON.stringify({ success: false, error: checkInsError.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Calculate average wait time
        const waitTimes = (checkIns || [])
          .filter(checkIn => checkIn.appointments?.start_time)
          .map(checkIn => {
            const checkInTime = new Date(checkIn.check_in_time);
            const appointmentTime = new Date(checkIn.appointments.start_time);
            return Math.max(0, appointmentTime.getTime() - checkInTime.getTime()) / (1000 * 60); // minutes
          });

        const averageWaitTime = waitTimes.length > 0 
          ? waitTimes.reduce((sum, time) => sum + time, 0) / waitTimes.length 
          : 0;

        const stats = {
          totalAppointments: appointments?.length || 0,
          scheduledAppointments: appointments?.filter(apt => apt.status === 'scheduled' || apt.status === 'confirmed')?.length || 0,
          checkedInPatients: appointments?.filter(apt => apt.status === 'checked-in' || apt.status === 'in-progress')?.length || 0,
          completedAppointments: appointments?.filter(apt => apt.status === 'completed')?.length || 0,
          cancelledAppointments: appointments?.filter(apt => apt.status === 'cancelled')?.length || 0,
          noShowAppointments: appointments?.filter(apt => apt.status === 'no-show')?.length || 0,
          totalRevenue: appointments
            ?.filter(apt => apt.status === 'completed' && apt.copay)
            ?.reduce((sum, apt) => sum + (apt.copay || 0), 0) || 0,
          averageWaitTime: Math.round(averageWaitTime),
          insuranceVerificationNeeded: appointments?.filter(apt => !apt.insurance_verified)?.length || 0
        };

        return new Response(
          JSON.stringify({ success: true, data: { stats } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /patients - List patients
      case path === '/patients' && method === 'GET': {
        const searchParam = url.searchParams.get('search');
        const pageParam = parseInt(url.searchParams.get('page') || '1');
        const limitParam = parseInt(url.searchParams.get('limit') || '50');

        let query = supabase
          .from('patients')
          .select('*', { count: 'exact' })
          .order('last_name', { ascending: true });

        if (searchParam) {
          query = query.or(`first_name.ilike.%${searchParam}%,last_name.ilike.%${searchParam}%,phone.ilike.%${searchParam}%,email.ilike.%${searchParam}%`);
        }

        // Pagination
        const from = (pageParam - 1) * limitParam;
        const to = from + limitParam - 1;
        query = query.range(from, to);

        const { data, error, count } = await query;

        if (error) {
          console.error('Error fetching patients:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            data: {
              patients: data || [],
              total: count || 0,
              page: pageParam,
              limit: limitParam,
              totalPages: Math.ceil((count || 0) / limitParam)
            }
          }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // POST /patients - Create new patient
      case path === '/patients' && method === 'POST': {
        if (!body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Request body is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const patientData = body as PatientRequest;

        // Validate required fields
        const requiredFields = ['first_name', 'last_name', 'phone', 'date_of_birth', 'gender'];
        for (const field of requiredFields) {
          if (!patientData[field as keyof PatientRequest]) {
            return new Response(
              JSON.stringify({ success: false, error: `Missing required field: ${field}` }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        }

        const { data, error } = await supabase
          .from('patients')
          .insert([patientData])
          .select()
          .single();

        if (error) {
          console.error('Error creating patient:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { patient: data } }),
          { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // PUT /patients/:id - Update patient
      case path.startsWith('/patients/') && method === 'PUT': {
        const patientId = path.split('/')[2];
        if (!patientId || !body) {
          return new Response(
            JSON.stringify({ success: false, error: 'Patient ID and request body are required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const updates = body as Partial<PatientRequest>;

        const { data, error } = await supabase
          .from('patients')
          .update({
            ...updates,
            updated_at: new Date().toISOString()
          })
          .eq('id', patientId)
          .select()
          .single();

        if (error) {
          console.error('Error updating patient:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { patient: data } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // GET /doctors - List available doctors
      case path === '/doctors' && method === 'GET': {
        const { data, error } = await supabase
          .from('users')
          .select('id, first_name, last_name, specialization')
          .eq('role_id', 'doctor')
          .eq('is_active', true)
          .order('last_name', { ascending: true });

        if (error) {
          console.error('Error fetching doctors:', error);
          return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        return new Response(
          JSON.stringify({ success: true, data: { doctors: data || [] } }),
          { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Default case - endpoint not found
      default: {
        return new Response(
          JSON.stringify({ success: false, error: `Endpoint not found: ${method} ${path}` }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }
  } catch (error) {
    console.error('Receptionist API Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Internal server error',
        details: error.message
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});