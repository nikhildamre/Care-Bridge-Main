import db from './supabase/database';

export interface HealthCheckResult {
  service: string;
  status: 'healthy' | 'degraded' | 'down';
  responseTime?: number;
  error?: string;
  details?: any;
}

export interface SystemHealthStatus {
  overall: 'healthy' | 'degraded' | 'down';
  services: HealthCheckResult[];
  timestamp: string;
  mode: 'production' | 'demo' | 'offline';
}

class SystemHealthChecker {
  private isOfflineMode = false;
  
  private async checkService(
    serviceName: string,
    checkFunction: () => Promise<any>,
    timeout: number = 3000, // Reduced timeout
    isCritical: boolean = false
  ): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout')), timeout);
      });
      
      // Race the check function against timeout
      await Promise.race([checkFunction(), timeoutPromise]);
      
      const responseTime = Date.now() - startTime;
      
      return {
        service: serviceName,
        status: 'healthy',
        responseTime
      };
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      
      // For non-critical services, degraded is acceptable
      const status = isCritical 
        ? (responseTime >= timeout ? 'down' : 'degraded')
        : 'degraded';
      
      return {
        service: serviceName,
        status,
        responseTime,
        error: error.message
      };
    }
  }

  async checkDatabaseConnection(): Promise<HealthCheckResult> {
    return this.checkService(
      'Database Connection',
      async () => {
        try {
          const response = await db.health.check();
          if (!response || response.status !== 'healthy') {
            throw new Error('Database health check failed');
          }
          return response;
        } catch (error) {
          // Mark as offline mode if backend is unavailable
          this.isOfflineMode = true;
          throw error;
        }
      },
      2000, // 2 second timeout
      false // Not critical - app can work in demo mode
    );
  }

  async checkAuthentication(): Promise<HealthCheckResult> {
    return this.checkService(
      'Authentication Service',
      async () => {
        const { data: { session } } = await db.auth.getSession();
        // This should not throw an error even if no session exists
        return { authenticated: !!session };
      },
      1000, // Quick check
      false
    );
  }

  async checkLocalStorage(): Promise<HealthCheckResult> {
    return this.checkService(
      'Local Storage',
      async () => {
        const testKey = 'carebridge_health_check';
        const testValue = 'test_value';
        
        localStorage.setItem(testKey, testValue);
        const retrieved = localStorage.getItem(testKey);
        localStorage.removeItem(testKey);
        
        if (retrieved !== testValue) {
          throw new Error('Local storage read/write failed');
        }
        
        return { localStorage: 'functional' };
      },
      500,
      true // Critical for app functionality
    );
  }

  async checkDemoMode(): Promise<HealthCheckResult> {
    return this.checkService(
      'Demo Mode',
      async () => {
        const demoUser = localStorage.getItem('carebridge_demo_user');
        return { 
          demoModeAvailable: true,
          demoUserPresent: !!demoUser
        };
      },
      100,
      false
    );
  }

  async checkBasicFunctionality(): Promise<HealthCheckResult> {
    return this.checkService(
      'Basic Functionality',
      async () => {
        // Test basic JavaScript functionality
        const testArray = [1, 2, 3];
        const testResult = testArray.map(x => x * 2);
        
        if (testResult.length !== 3 || testResult[0] !== 2) {
          throw new Error('Basic functionality test failed');
        }
        
        return { basicFunctional: true };
      },
      100,
      true
    );
  }

  private determineOperatingMode(results: HealthCheckResult[]): 'production' | 'demo' | 'offline' {
    const dbConnection = results.find(r => r.service === 'Database Connection');
    const localStorage = results.find(r => r.service === 'Local Storage');
    const demoMode = results.find(r => r.service === 'Demo Mode');
    
    // If database is healthy, we're in production mode
    if (dbConnection?.status === 'healthy') {
      return 'production';
    }
    
    // If localStorage works and demo mode is available, we're in demo mode
    if (localStorage?.status === 'healthy' && demoMode?.status === 'healthy') {
      return 'demo';
    }
    
    // Otherwise, we're offline
    return 'offline';
  }

  async performFullHealthCheck(): Promise<SystemHealthStatus> {
    console.log('Starting comprehensive system health check...');
    
    const checks = [
      this.checkBasicFunctionality(),
      this.checkLocalStorage(),
      this.checkDemoMode(),
      this.checkAuthentication(),
      this.checkDatabaseConnection(),
    ];

    const results = await Promise.all(checks);
    const mode = this.determineOperatingMode(results);
    
    // Determine overall health based on mode
    let overallStatus: 'healthy' | 'degraded' | 'down';
    
    const criticalChecks = results.filter(r => 
      ['Basic Functionality', 'Local Storage'].includes(r.service)
    );
    
    if (criticalChecks.some(r => r.status === 'down')) {
      overallStatus = 'down';
    } else if (mode === 'production') {
      // In production mode, consider database status
      const dbStatus = results.find(r => r.service === 'Database Connection')?.status;
      overallStatus = dbStatus === 'healthy' ? 'healthy' : 'degraded';
    } else if (mode === 'demo') {
      // In demo mode, we're healthy if basic functionality works
      overallStatus = 'healthy';
    } else {
      overallStatus = 'degraded';
    }

    const healthStatus: SystemHealthStatus = {
      overall: overallStatus,
      services: results,
      timestamp: new Date().toISOString(),
      mode
    };

    console.log('Health check completed:', {
      overall: healthStatus.overall,
      mode: healthStatus.mode,
      servicesCount: results.length
    });
    
    return healthStatus;
  }

  async performQuickHealthCheck(): Promise<SystemHealthStatus> {
    console.log('Starting quick health check...');
    
    // Only check essential services for quick check
    const checks = [
      this.checkBasicFunctionality(),
      this.checkLocalStorage(),
      this.checkDemoMode()
    ];

    const results = await Promise.all(checks);
    const mode = this.determineOperatingMode(results);
    
    const overallStatus = results.every(r => r.status === 'healthy') 
      ? 'healthy' 
      : results.some(r => r.status === 'down') 
        ? 'down' 
        : 'degraded';

    return {
      overall: overallStatus,
      services: results,
      timestamp: new Date().toISOString(),
      mode
    };
  }

  getOperatingMode(): string {
    if (this.isOfflineMode) return 'demo';
    return 'production';
  }
}

// Singleton instance
export const systemHealth = new SystemHealthChecker();

// Utility functions
export const isSystemHealthy = (status: SystemHealthStatus): boolean => {
  return status.overall === 'healthy';
};

export const getCriticalIssues = (status: SystemHealthStatus): HealthCheckResult[] => {
  return status.services.filter(service => service.status === 'down');
};

export const getWarnings = (status: SystemHealthStatus): HealthCheckResult[] => {
  return status.services.filter(service => service.status === 'degraded');
};

export const formatHealthStatus = (status: SystemHealthStatus): string => {
  const { overall, services, mode } = status;
  const totalServices = services.length;
  const healthyServices = services.filter(s => s.status === 'healthy').length;
  
  return `System Status: ${overall.toUpperCase()} (${healthyServices}/${totalServices} services healthy) - Mode: ${mode.toUpperCase()}`;
};

export const getSystemMode = (status: SystemHealthStatus): string => {
  return status.mode;
};

// Auto health check on app start
export const initializeHealthCheck = async (): Promise<SystemHealthStatus> => {
  try {
    const healthStatus = await systemHealth.performQuickHealthCheck();
    
    console.log(formatHealthStatus(healthStatus));
    
    if (!isSystemHealthy(healthStatus)) {
      const criticalIssues = getCriticalIssues(healthStatus);
      const warnings = getWarnings(healthStatus);
      
      if (criticalIssues.length > 0) {
        console.error('Critical system issues detected:', criticalIssues.map(i => i.service));
      }
      
      if (warnings.length > 0) {
        console.warn('System warnings:', warnings.map(w => `${w.service}: ${w.error}`));
      }
      
      // If we're in demo mode, that's acceptable
      if (healthStatus.mode === 'demo') {
        console.log('✅ Running in demo mode - limited functionality available');
      }
    } else {
      console.log('✅ System health check passed');
    }
    
    return healthStatus;
  } catch (error) {
    console.error('Health check initialization failed:', error);
    
    // Return a fallback status
    return {
      overall: 'degraded',
      services: [{
        service: 'Health Check System',
        status: 'down',
        error: error instanceof Error ? error.message : 'Unknown error'
      }],
      timestamp: new Date().toISOString(),
      mode: 'offline'
    };
  }
};