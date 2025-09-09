import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

export function createLabRoutes(app: any) {
  // Get lab queue - pending orders
  app.get('/make-server-c5f7f431/lab/queue', async (c: any) => {
    try {
      const { priority, status = 'pending', limit = 50, offset = 0 } = c.req.query();

      let query = supabase
        .from('lab_orders')
        .select(`
          *,
          patients (id, first_name, last_name, mrn, date_of_birth),
          ordered_by:user_profiles!lab_orders_ordered_by_fkey (first_name, last_name)
        `)
        .eq('status', status)
        .order('order_date', { ascending: true })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (priority) {
        query = query.eq('priority', priority);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching lab queue:', error);
        return c.json({ error: 'Failed to fetch lab queue' }, 500);
      }

      return c.json({ lab_orders: data || [] });
    } catch (error) {
      console.error('Lab queue endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Update lab order status
  app.put('/make-server-c5f7f431/lab/orders/:id/status', async (c: any) => {
    try {
      const orderId = c.req.param('id');
      const { status, technician_notes } = await c.req.json();
      const user = c.get('user');

      const updateData: any = {
        status,
        updated_at: new Date().toISOString()
      };

      if (status === 'in_progress') {
        updateData.started_at = new Date().toISOString();
        updateData.technician_id = user.id;
      } else if (status === 'completed') {
        updateData.completed_at = new Date().toISOString();
      }

      if (technician_notes) {
        updateData.technician_notes = technician_notes;
      }

      const { data, error } = await supabase
        .from('lab_orders')
        .update(updateData)
        .eq('id', orderId)
        .select(`
          *,
          patients (first_name, last_name, mrn),
          technician:user_profiles!lab_orders_technician_id_fkey (first_name, last_name)
        `)
        .single();

      if (error) {
        console.error('Error updating lab order status:', error);
        return c.json({ error: 'Failed to update lab order status' }, 500);
      }

      // Create audit log
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'UPDATE',
        resource_type: 'lab_order',
        resource_id: orderId,
        details: { 
          status: status,
          previous_status: data.status
        },
        timestamp: new Date().toISOString()
      });

      return c.json({ lab_order: data });
    } catch (error) {
      console.error('Update lab order status error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Create lab result
  app.post('/make-server-c5f7f431/lab/results', async (c: any) => {
    try {
      const resultData = await c.req.json();
      const user = c.get('user');

      const labResult = {
        ...resultData,
        technician_id: user.id,
        result_date: new Date().toISOString(),
        status: 'pending_review'
      };

      const { data, error } = await supabase
        .from('lab_results')
        .insert(labResult)
        .select(`
          *,
          patients (first_name, last_name, mrn),
          technician:user_profiles!lab_results_technician_id_fkey (first_name, last_name),
          ordered_by:user_profiles!lab_results_ordered_by_fkey (first_name, last_name)
        `)
        .single();

      if (error) {
        console.error('Error creating lab result:', error);
        return c.json({ error: 'Failed to create lab result' }, 500);
      }

      // Update the corresponding lab order status
      await supabase
        .from('lab_orders')
        .update({ status: 'completed', completed_at: new Date().toISOString() })
        .eq('id', resultData.order_id);

      // Create audit log
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'CREATE',
        resource_type: 'lab_result',
        resource_id: data.id,
        details: { 
          patient_id: labResult.patient_id,
          test_type: labResult.test_type
        },
        timestamp: new Date().toISOString()
      });

      return c.json({ lab_result: data });
    } catch (error) {
      console.error('Create lab result error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Get lab results
  app.get('/make-server-c5f7f431/lab/results', async (c: any) => {
    try {
      const { patient_id, status, test_type, limit = 50, offset = 0 } = c.req.query();

      let query = supabase
        .from('lab_results')
        .select(`
          *,
          patients (first_name, last_name, mrn, date_of_birth),
          technician:user_profiles!lab_results_technician_id_fkey (first_name, last_name),
          ordered_by:user_profiles!lab_results_ordered_by_fkey (first_name, last_name),
          reviewed_by:user_profiles!lab_results_reviewed_by_fkey (first_name, last_name)
        `)
        .order('result_date', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (patient_id) {
        query = query.eq('patient_id', patient_id);
      }

      if (status) {
        query = query.eq('status', status);
      }

      if (test_type) {
        query = query.eq('test_type', test_type);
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

  // Update lab result
  app.put('/make-server-c5f7f431/lab/results/:id', async (c: any) => {
    try {
      const resultId = c.req.param('id');
      const updateData = await c.req.json();
      const user = c.get('user');

      const { data, error } = await supabase
        .from('lab_results')
        .update({
          ...updateData,
          updated_at: new Date().toISOString()
        })
        .eq('id', resultId)
        .select(`
          *,
          patients (first_name, last_name, mrn),
          technician:user_profiles!lab_results_technician_id_fkey (first_name, last_name)
        `)
        .single();

      if (error) {
        console.error('Error updating lab result:', error);
        return c.json({ error: 'Failed to update lab result' }, 500);
      }

      // Create audit log
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'UPDATE',
        resource_type: 'lab_result',
        resource_id: resultId,
        details: updateData,
        timestamp: new Date().toISOString()
      });

      return c.json({ lab_result: data });
    } catch (error) {
      console.error('Update lab result error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Get lab equipment status
  app.get('/make-server-c5f7f431/lab/equipment', async (c: any) => {
    try {
      const { status, type, limit = 50, offset = 0 } = c.req.query();

      let query = supabase
        .from('lab_equipment')
        .select('*')
        .order('name')
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (status) {
        query = query.eq('status', status);
      }

      if (type) {
        query = query.eq('type', type);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching lab equipment:', error);
        return c.json({ error: 'Failed to fetch lab equipment' }, 500);
      }

      return c.json({ equipment: data || [] });
    } catch (error) {
      console.error('Lab equipment endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Update equipment status
  app.put('/make-server-c5f7f431/lab/equipment/:id', async (c: any) => {
    try {
      const equipmentId = c.req.param('id');
      const updateData = await c.req.json();
      const user = c.get('user');

      const { data, error } = await supabase
        .from('lab_equipment')
        .update({
          ...updateData,
          last_updated: new Date().toISOString(),
          updated_by: user.id
        })
        .eq('id', equipmentId)
        .select('*')
        .single();

      if (error) {
        console.error('Error updating lab equipment:', error);
        return c.json({ error: 'Failed to update lab equipment' }, 500);
      }

      // Create audit log
      await supabase.from('audit_logs').insert({
        user_id: user.id,
        action: 'UPDATE',
        resource_type: 'lab_equipment',
        resource_id: equipmentId,
        details: updateData,
        timestamp: new Date().toISOString()
      });

      return c.json({ equipment: data });
    } catch (error) {
      console.error('Update lab equipment error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Lab statistics and metrics
  app.get('/make-server-c5f7f431/lab/metrics', async (c: any) => {
    try {
      const { start_date, end_date } = c.req.query();
      
      const startDate = start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const endDate = end_date || new Date().toISOString();

      // Get various lab metrics
      const [
        { data: totalOrders },
        { data: completedOrders },
        { data: pendingOrders },
        { data: criticalResults }
      ] = await Promise.all([
        supabase
          .from('lab_orders')
          .select('id')
          .gte('order_date', startDate)
          .lte('order_date', endDate),
        supabase
          .from('lab_orders')
          .select('id')
          .eq('status', 'completed')
          .gte('order_date', startDate)
          .lte('order_date', endDate),
        supabase
          .from('lab_orders')
          .select('id')
          .eq('status', 'pending')
          .gte('order_date', startDate)
          .lte('order_date', endDate),
        supabase
          .from('lab_results')
          .select('id')
          .eq('critical_alert', true)
          .gte('result_date', startDate)
          .lte('result_date', endDate)
      ]);

      const metrics = {
        total_orders: totalOrders?.length || 0,
        completed_orders: completedOrders?.length || 0,
        pending_orders: pendingOrders?.length || 0,
        critical_results: criticalResults?.length || 0,
        completion_rate: totalOrders?.length ? 
          Math.round((completedOrders?.length || 0) / totalOrders.length * 100) : 0,
        period: { start_date: startDate, end_date: endDate }
      };

      return c.json({ metrics });
    } catch (error) {
      console.error('Lab metrics endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  console.log('✅ Lab routes initialized successfully');
}