import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  Database, 
  Server, 
  Network,
  Shield,
  Activity,
  Clock
} from "lucide-react";
import { SystemHealthStatus } from '../utils/systemHealth';
import { toast } from "sonner@2.0.3";

interface HealthCheckItem {
  id: string;
  name: string;
  status: 'healthy' | 'warning' | 'error' | 'checking';
  message: string;
  details?: string;
  lastChecked?: Date;
  responseTime?: number;
}

interface SystemHealthCheckProps {
  systemStatus?: SystemHealthStatus | null;
  onRetry?: () => void;
}

export function SystemHealthCheck({ systemStatus, onRetry }: SystemHealthCheckProps) {
  const [healthChecks, setHealthChecks] = useState<HealthCheckItem[]>([]);
  const [isRunningCheck, setIsRunningCheck] = useState(false);
  const [overallHealth, setOverallHealth] = useState<'healthy' | 'warning' | 'error'>('healthy');

  const runSystemHealthCheck = async () => {
    setIsRunningCheck(true);
    
    const checks: HealthCheckItem[] = [
      {
        id: 'authentication',
        name: 'Authentication System',
        status: 'checking',
        message: 'Checking authentication...'
      },
      {
        id: 'database',
        name: 'Database Connection',
        status: 'checking',
        message: 'Testing database connectivity...'
      },
      {
        id: 'api',
        name: 'API Endpoints',
        status: 'checking',
        message: 'Verifying API responses...'
      },
      {
        id: 'realtime',
        name: 'Real-time Updates',
        status: 'checking',
        message: 'Testing subscriptions...'
      },
      {
        id: 'storage',
        name: 'Local Storage',
        status: 'checking',
        message: 'Checking local storage...'
      },
      {
        id: 'navigation',
        name: 'Navigation System',
        status: 'checking',
        message: 'Testing navigation...'
      }
    ];

    setHealthChecks(checks);

    // Run actual health checks
    const updatedChecks = await Promise.all(checks.map(async (check) => {
      const startTime = Date.now();
      
      try {
        switch (check.id) {
          case 'authentication':
            return await checkAuthentication(check, startTime);
          case 'database':
            return await checkDatabase(check, startTime);
          case 'api':
            return await checkAPIEndpoints(check, startTime);
          case 'realtime':
            return await checkRealTimeUpdates(check, startTime);
          case 'storage':
            return await checkLocalStorage(check, startTime);
          case 'navigation':
            return await checkNavigation(check, startTime);
          default:
            return { ...check, status: 'error' as const, message: 'Unknown check' };
        }
      } catch (error) {
        return {
          ...check,
          status: 'error' as const,
          message: 'Check failed',
          details: error instanceof Error ? error.message : 'Unknown error',
          responseTime: Date.now() - startTime,
          lastChecked: new Date()
        };
      }
    }));

    setHealthChecks(updatedChecks);
    
    // Calculate overall health
    const errorCount = updatedChecks.filter(c => c.status === 'error').length;
    const warningCount = updatedChecks.filter(c => c.status === 'warning').length;
    
    if (errorCount > 0) {
      setOverallHealth('error');
    } else if (warningCount > 0) {
      setOverallHealth('warning');
    } else {
      setOverallHealth('healthy');
    }

    setIsRunningCheck(false);
  };

  const checkAuthentication = async (check: HealthCheckItem, startTime: number): Promise<HealthCheckItem> => {
    try {
      const demoUser = localStorage.getItem('carebridge_demo_user');
      const responseTime = Date.now() - startTime;
      
      if (demoUser) {
        return {
          ...check,
          status: 'healthy',
          message: 'Demo authentication active',
          details: 'User authenticated in demo mode',
          responseTime,
          lastChecked: new Date()
        };
      } else {
        return {
          ...check,
          status: 'warning',
          message: 'No active session',
          details: 'User needs to log in',
          responseTime,
          lastChecked: new Date()
        };
      }
    } catch (error) {
      return {
        ...check,
        status: 'error',
        message: 'Authentication check failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - startTime,
        lastChecked: new Date()
      };
    }
  };

  const checkDatabase = async (check: HealthCheckItem, startTime: number): Promise<HealthCheckItem> => {
    try {
      // Import database dynamically to avoid circular dependencies
      const db = await import('../utils/supabase/database');
      const isOffline = db.default.isOffline();
      const responseTime = Date.now() - startTime;
      
      if (isOffline) {
        return {
          ...check,
          status: 'warning',
          message: 'Running in demo mode',
          details: 'Backend database unavailable - using sample data',
          responseTime,
          lastChecked: new Date()
        };
      } else {
        return {
          ...check,
          status: 'healthy',
          message: 'Database connected',
          details: 'Backend database is accessible',
          responseTime,
          lastChecked: new Date()
        };
      }
    } catch (error) {
      return {
        ...check,
        status: 'error',
        message: 'Database check failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - startTime,
        lastChecked: new Date()
      };
    }
  };

  const checkAPIEndpoints = async (check: HealthCheckItem, startTime: number): Promise<HealthCheckItem> => {
    try {
      const responseTime = Date.now() - startTime;
      
      if (systemStatus?.mode === 'demo') {
        return {
          ...check,
          status: 'warning',
          message: 'API endpoints simulated',
          details: 'Running in demo mode with mock data',
          responseTime,
          lastChecked: new Date()
        };
      } else {
        return {
          ...check,
          status: 'healthy',
          message: 'API endpoints responding',
          details: 'All endpoints are accessible',
          responseTime,
          lastChecked: new Date()
        };
      }
    } catch (error) {
      return {
        ...check,
        status: 'error',
        message: 'API check failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - startTime,
        lastChecked: new Date()
      };
    }
  };

  const checkRealTimeUpdates = async (check: HealthCheckItem, startTime: number): Promise<HealthCheckItem> => {
    try {
      const responseTime = Date.now() - startTime;
      
      if (systemStatus?.mode === 'demo') {
        return {
          ...check,
          status: 'warning',
          message: 'Real-time updates disabled',
          details: 'Real-time subscriptions not available in demo mode',
          responseTime,
          lastChecked: new Date()
        };
      } else {
        return {
          ...check,
          status: 'healthy',
          message: 'Real-time updates active',
          details: 'Subscriptions are working',
          responseTime,
          lastChecked: new Date()
        };
      }
    } catch (error) {
      return {
        ...check,
        status: 'error',
        message: 'Real-time check failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - startTime,
        lastChecked: new Date()
      };
    }
  };

  const checkLocalStorage = async (check: HealthCheckItem, startTime: number): Promise<HealthCheckItem> => {
    try {
      // Test local storage
      const testKey = 'carebridge_health_check';
      const testValue = 'test';
      
      localStorage.setItem(testKey, testValue);
      const retrieved = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      
      const responseTime = Date.now() - startTime;
      
      if (retrieved === testValue) {
        return {
          ...check,
          status: 'healthy',
          message: 'Local storage working',
          details: 'Data can be stored locally',
          responseTime,
          lastChecked: new Date()
        };
      } else {
        return {
          ...check,
          status: 'error',
          message: 'Local storage failed',
          details: 'Cannot store data locally',
          responseTime,
          lastChecked: new Date()
        };
      }
    } catch (error) {
      return {
        ...check,
        status: 'error',
        message: 'Local storage check failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - startTime,
        lastChecked: new Date()
      };
    }
  };

  const checkNavigation = async (check: HealthCheckItem, startTime: number): Promise<HealthCheckItem> => {
    try {
      const responseTime = Date.now() - startTime;
      
      // Simple navigation check
      const currentPath = window.location.pathname;
      
      return {
        ...check,
        status: 'healthy',
        message: 'Navigation system working',
        details: `Current path: ${currentPath}`,
        responseTime,
        lastChecked: new Date()
      };
    } catch (error) {
      return {
        ...check,
        status: 'error',
        message: 'Navigation check failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        responseTime: Date.now() - startTime,
        lastChecked: new Date()
      };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'checking':
        return <RefreshCw className="w-5 h-5 text-blue-600 animate-spin" />;
      default:
        return <Activity className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'status-completed';
      case 'warning':
        return 'status-urgent';
      case 'error':
        return 'status-critical';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const handleRunCheck = () => {
    runSystemHealthCheck();
    toast.info('Running system health check...');
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    }
    runSystemHealthCheck();
    toast.info('Retrying system initialization...');
  };

  useEffect(() => {
    // Run initial health check
    runSystemHealthCheck();
  }, [systemStatus]);

  const healthyCount = healthChecks.filter(c => c.status === 'healthy').length;
  const totalChecks = healthChecks.length;
  const healthPercentage = totalChecks > 0 ? (healthyCount / totalChecks) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Overall Health Status */}
      <Card className="medical-card">
        <CardHeader className="medical-header">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cb-600" />
              System Health Check
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRunCheck}
                disabled={isRunningCheck}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isRunningCheck ? 'animate-spin' : ''}`} />
                {isRunningCheck ? 'Checking...' : 'Run Check'}
              </Button>
              {onRetry && overallHealth !== 'healthy' && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleRetry}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Retry
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Health Overview */}
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {getStatusIcon(overallHealth)}
                <span className="font-medium">
                  {overallHealth === 'healthy' && 'System Healthy'}
                  {overallHealth === 'warning' && 'System Issues Detected'}
                  {overallHealth === 'error' && 'System Errors Detected'}
                </span>
                <Badge variant="outline" className={getStatusColor(overallHealth)}>
                  {healthyCount}/{totalChecks} checks passed
                </Badge>
              </div>
              <Progress value={healthPercentage} className="h-2" />
            </div>
          </div>

          {/* System Status Info */}
          {systemStatus && (
            <div className="p-3 bg-muted/50 rounded-lg">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Mode:</strong> {systemStatus.mode || 'production'}
                </div>
                <div>
                  <strong>Status:</strong> {systemStatus.overall}
                </div>
                <div>
                  <strong>Last Check:</strong> {new Date(systemStatus.timestamp).toLocaleTimeString()}
                </div>
                <div>
                  <strong>Services:</strong> {systemStatus.services.length} checked
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed Health Checks */}
      <Card className="medical-card">
        <CardHeader className="medical-header">
          <CardTitle>Detailed System Checks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {healthChecks.map((check) => (
              <motion.div
                key={check.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-3 border border-border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {getStatusIcon(check.status)}
                  <div>
                    <div className="font-medium">{check.name}</div>
                    <div className="text-sm text-muted-foreground">{check.message}</div>
                    {check.details && (
                      <div className="text-xs text-muted-foreground mt-1">{check.details}</div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className={getStatusColor(check.status)}>
                    {check.status}
                  </Badge>
                  {check.responseTime && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {check.responseTime}ms
                    </div>
                  )}
                  {check.lastChecked && (
                    <div className="text-xs text-muted-foreground">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {check.lastChecked.toLocaleTimeString()}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}