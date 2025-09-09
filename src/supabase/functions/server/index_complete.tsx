import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import * as kv from './kv_store.tsx';
import { createNurseRoutes } from './nurse.tsx';

// Initialize Supabase client with service role key for admin operations
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

const app = new Hono();

// Middleware
app.use('*', logger(console.log));
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// Helper function to verify JWT token
async function verifyToken(token: string) {
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      throw new Error('Invalid token');
    }
    return user;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

// Helper function to get user profile
async function getUserProfile(userId: string) {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select(`
        *,
        hospitals (*),
        roles (*)
      `)
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

// Authentication middleware
async function requireAuth(c: any, next: any) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader) {
    return c.json({ error: 'Authorization header missing' }, 401);
  }

  const token = authHeader.replace('Bearer ', '');
  const user = await verifyToken(token);
  
  if (!user) {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }

  c.set('user', user);
  await next();
}

// Role-based authorization middleware
function requireRole(allowedRoles: string[]) {
  return async (c: any, next: any) => {
    const user = c.get('user');
    const profile = await getUserProfile(user.id);
    
    if (!profile || !allowedRoles.includes(profile.roles.id)) {
      return c.json({ error: 'Insufficient permissions' }, 403);
    }
    
    c.set('userProfile', profile);
    await next();
  };
}

// Health check endpoint
app.get('/make-server-c5f7f431/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Initialize nurse-specific routes
console.log('🏥 Initializing nurse module routes...');
try {
  createNurseRoutes(app);
  console.log('✅ Nurse module routes initialized successfully');
} catch (error) {
  console.error('❌ Failed to initialize nurse routes:', error);
}

// Start the server
console.log('🚀 Starting CareBridge server...');
Deno.serve(app.fetch);
console.log('✅ CareBridge server started and listening for connections');