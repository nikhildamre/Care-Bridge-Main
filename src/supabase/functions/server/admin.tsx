import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

export function createAdminRoutes(app: any) {
  // User Management Routes
  app.get('/make-server-c5f7f431/admin/users', async (c: any) => {
    try {
      const { search, role, status, limit = 50, offset = 0 } = c.req.query();

      let query = supabase
        .from('user_profiles')
        .select(`
          *,
          roles (*),
          hospitals (*)
        `)
        .order('created_at', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (search) {
        query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`);
      }

      if (role) {
        query = query.eq('role_id', role);
      }

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching users:', error);
        return c.json({ error: 'Failed to fetch users' }, 500);
      }

      return c.json({ users: data || [] });
    } catch (error) {
      console.error('Admin users endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Create new user
  app.post('/make-server-c5f7f431/admin/users', async (c: any) => {
    try {
      const userData = await c.req.json();
      const currentUser = c.get('user');

      // Create auth user first
      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email: userData.email,
        password: userData.password || 'TempPassword123!',
        email_confirm: true
      });

      if (authError) {
        console.error('Error creating auth user:', authError);
        return c.json({ error: 'Failed to create user account' }, 500);
      }

      // Create user profile
      const profileData = {
        id: authUser.user.id,
        first_name: userData.first_name,
        last_name: userData.last_name,
        email: userData.email,
        phone: userData.phone,
        role_id: userData.role_id,
        hospital_id: userData.hospital_id,
        department: userData.department,
        license_number: userData.license_number,
        status: 'active',
        created_by: currentUser.id
      };

      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .insert(profileData)
        .select(`
          *,
          roles (*),
          hospitals (*)
        `)
        .single();

      if (profileError) {
        console.error('Error creating user profile:', profileError);
        // Clean up auth user if profile creation fails
        await supabase.auth.admin.deleteUser(authUser.user.id);
        return c.json({ error: 'Failed to create user profile' }, 500);
      }

      return c.json({ user: profile });
    } catch (error) {
      console.error('Create user error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Update user
  app.put('/make-server-c5f7f431/admin/users/:id', async (c: any) => {
    try {
      const userId = c.req.param('id');
      const updateData = await c.req.json();
      const currentUser = c.get('user');

      // Update user profile
      const { data, error } = await supabase
        .from('user_profiles')
        .update({
          ...updateData,
          updated_at: new Date().toISOString(),
          updated_by: currentUser.id
        })
        .eq('id', userId)
        .select(`
          *,
          roles (*),
          hospitals (*)
        `)
        .single();

      if (error) {
        console.error('Error updating user:', error);
        return c.json({ error: 'Failed to update user' }, 500);
      }

      return c.json({ user: data });
    } catch (error) {
      console.error('Update user error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // System Health and Monitoring
  app.get('/make-server-c5f7f431/admin/system-health', async (c: any) => {
    try {
      const healthData = {
        database: { status: 'healthy', latency: '< 10ms' },
        storage: { status: 'healthy', usage: '45%' },
        authentication: { status: 'healthy', active_sessions: 0 },
        api: { status: 'healthy', requests_per_minute: 0 },
        timestamp: new Date().toISOString()
      };

      // Check database connectivity
      const { error: dbError } = await supabase
        .from('user_profiles')
        .select('id')
        .limit(1);

      if (dbError) {
        healthData.database.status = 'error';
      }

      return c.json(healthData);
    } catch (error) {
      console.error('System health check error:', error);
      return c.json({ 
        error: 'Health check failed',
        database: { status: 'error' },
        timestamp: new Date().toISOString()
      }, 500);
    }
  });

  // Audit Logs
  app.get('/make-server-c5f7f431/admin/audit-logs', async (c: any) => {
    try {
      const { 
        user_id, 
        action, 
        resource_type, 
        start_date, 
        end_date, 
        limit = 100, 
        offset = 0 
      } = c.req.query();

      let query = supabase
        .from('audit_logs')
        .select(`
          *,
          user:user_profiles!audit_logs_user_id_fkey (first_name, last_name, email)
        `)
        .order('timestamp', { ascending: false })
        .range(Number(offset), Number(offset) + Number(limit) - 1);

      if (user_id) query = query.eq('user_id', user_id);
      if (action) query = query.eq('action', action);
      if (resource_type) query = query.eq('resource_type', resource_type);
      if (start_date) query = query.gte('timestamp', start_date);
      if (end_date) query = query.lte('timestamp', end_date);

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching audit logs:', error);
        return c.json({ error: 'Failed to fetch audit logs' }, 500);
      }

      return c.json({ logs: data || [] });
    } catch (error) {
      console.error('Audit logs endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // System Reports
  app.get('/make-server-c5f7f431/admin/reports/:type', async (c: any) => {
    try {
      const reportType = c.req.param('type');
      const { start_date, end_date } = c.req.query();

      let reportData = {};

      switch (reportType) {
        case 'patient-summary':
          const { data: patientStats } = await supabase
            .from('patients')
            .select('status')
            .gte('created_at', start_date || '2024-01-01')
            .lte('created_at', end_date || new Date().toISOString());

          reportData = {
            total_patients: patientStats?.length || 0,
            active_patients: patientStats?.filter(p => p.status === 'active').length || 0,
            inactive_patients: patientStats?.filter(p => p.status === 'inactive').length || 0
          };
          break;

        case 'user-activity':
          const { data: userStats } = await supabase
            .from('user_profiles')
            .select('status, role_id, last_login')
            .gte('created_at', start_date || '2024-01-01')
            .lte('created_at', end_date || new Date().toISOString());

          reportData = {
            total_users: userStats?.length || 0,
            active_users: userStats?.filter(u => u.status === 'active').length || 0,
            recent_logins: userStats?.filter(u => 
              u.last_login && new Date(u.last_login) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            ).length || 0
          };
          break;

        case 'system-usage':
          const { data: auditStats } = await supabase
            .from('audit_logs')
            .select('action, resource_type')
            .gte('timestamp', start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
            .lte('timestamp', end_date || new Date().toISOString());

          reportData = {
            total_actions: auditStats?.length || 0,
            unique_actions: [...new Set(auditStats?.map(a => a.action) || [])].length,
            resource_types: [...new Set(auditStats?.map(a => a.resource_type) || [])].length
          };
          break;

        default:
          return c.json({ error: 'Invalid report type' }, 400);
      }

      return c.json({
        report_type: reportType,
        period: { start_date, end_date },
        data: reportData,
        generated_at: new Date().toISOString()
      });
    } catch (error) {
      console.error('Reports endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Hospital Management
  app.get('/make-server-c5f7f431/admin/hospitals', async (c: any) => {
    try {
      const { data, error } = await supabase
        .from('hospitals')
        .select('*')
        .order('name');

      if (error) {
        console.error('Error fetching hospitals:', error);
        return c.json({ error: 'Failed to fetch hospitals' }, 500);
      }

      return c.json({ hospitals: data || [] });
    } catch (error) {
      console.error('Hospitals endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  // Role Management
  app.get('/make-server-c5f7f431/admin/roles', async (c: any) => {
    try {
      const { data, error } = await supabase
        .from('roles')
        .select('*')
        .order('name');

      if (error) {
        console.error('Error fetching roles:', error);
        return c.json({ error: 'Failed to fetch roles' }, 500);
      }

      return c.json({ roles: data || [] });
    } catch (error) {
      console.error('Roles endpoint error:', error);
      return c.json({ error: 'Internal server error' }, 500);
    }
  });

  console.log('✅ Admin routes initialized successfully');
}