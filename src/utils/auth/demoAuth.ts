// Demo authentication utilities for nurse module
export interface DemoUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  accessToken?: string;
}

// Generate a demo access token
export function generateDemoToken(userId: string): string {
  return `demo-token-${userId}-${Date.now()}`;
}

// Get current demo user from localStorage
export function getCurrentDemoUser(): DemoUser | null {
  try {
    const demoUserData = localStorage.getItem('carebridge_demo_user');
    if (demoUserData) {
      const user = JSON.parse(demoUserData);
      return {
        id: user.id || 'demo-user',
        email: user.email || 'demo@carebridge.com',
        firstName: user.first_name || user.firstName || 'Demo',
        lastName: user.last_name || user.lastName || 'User',
        role: user.role?.id || 'nurse',
        accessToken: generateDemoToken(user.id || 'demo-user')
      };
    }
  } catch (error) {
    console.error('Error getting demo user:', error);
  }
  return null;
}

// Check if we're in demo mode
export function isDemoMode(): boolean {
  return localStorage.getItem('carebridge_demo_user') !== null;
}

// Get access token for API calls
export async function getAuthToken(): Promise<string | null> {
  try {
    // Check if we're in a browser environment
    if (typeof window === 'undefined') {
      return null;
    }

    // Try to get real access token first
    try {
      // Use existing supabase client to avoid multiple instances
      const { supabase } = await import('../supabase/client');
      
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.log('⚠️ Auth session error:', error.message);
      } else if (session?.access_token) {
        console.log('✅ Real access token obtained');
        return session.access_token;
      }
    } catch (error) {
      console.log('⚠️ Real auth not available, checking demo mode');
    }

    // Fall back to demo mode
    if (isDemoMode()) {
      const demoUser = getCurrentDemoUser();
      const token = demoUser?.accessToken || generateDemoToken('demo-user');
      console.log('🎭 Using demo token');
      return token;
    }

    console.log('⚠️ No authentication available - using anonymous access');
    // Return a fallback token that the server can recognize as demo mode
    return 'demo-anonymous-token';
  } catch (error) {
    console.error('Error getting auth token:', error);
    // Return demo token as last resort
    return generateDemoToken('fallback-user');
  }
}