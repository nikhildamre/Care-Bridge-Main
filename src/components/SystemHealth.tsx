import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { 
  Activity,
  Server,
  Database,
  HardDrive,
  Cpu,
  Memory,
  Wifi,
  Shield,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Download,
  TrendingUp,
  TrendingDown,
  Zap,
  Monitor,
  ArrowLeft,
  Settings,
  Bug,
  Globe,
  Lock,
  Users,
  FileText,
  BarChart3
} from "lucide-react";
import { DashboardProps } from '../types';
import { cardVariants, pulseAnimation } from '../utils/animations';
import { formatDateTime } from '../utils/helpers';
import { toast } from "sonner@2.0.3";

interface SystemMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  status: 'healthy' | 'warning' | 'critical';
  threshold: {
    warning: number;
    critical: number;
  };
  trend: 'up' | 'down' | 'stable';
  lastUpdated: string;
}

interface SystemService {
  id: string;
  name: string;
  description: string;
  status: 'running' | 'stopped' | 'error' | 'maintenance';
  uptime: string;
  lastRestart: string;
  port?: number;
  version?: string;
  dependencies: string[];
}

interface SystemLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'critical';
  service: string;
  message: string;
  details?: string;
}

interface BackupStatus {
  id: string;
  name: string;
  type: 'full' | 'incremental' | 'differential';
  status: 'completed' | 'running' | 'failed' | 'scheduled';
  lastRun: string;
  nextRun?: string;
  size: string;
  duration: string;
}

interface SecurityCheck {
  id: string;
  name: string;
  category: string;
  status: 'passed' | 'failed' | 'warning';
  lastCheck: string;
  description: string;
  recommendation?: string;
}

export function SystemHealth({ user, onNavigate, onBack }: DashboardProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [metrics, setMetrics] = useState<SystemMetric[]>([]);
  const [services, setServices] = useState<SystemService[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [backups, setBackups] = useState<BackupStatus[]>([]);
  const [securityChecks, setSecurityChecks] = useState<SecurityCheck[]>([]);
  const [lastRefresh, setLastRefresh] = useState(new Date().toISOString());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadSystemData();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadSystemData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadSystemData = async () => {
    setRefreshing(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock system metrics
    const mockMetrics: SystemMetric[] = [
      {
        id: 'cpu',
        name: 'CPU Usage',
        value: Math.random() * 60 + 20, // 20-80%
        unit: '%',
        status: 'healthy',
        threshold: { warning: 70, critical: 90 },
        trend: Math.random() > 0.5 ? 'up' : 'down',
        lastUpdated: new Date().toISOString()
      },
      {
        id: 'memory',
        name: 'Memory Usage',
        value: Math.random() * 50 + 40, // 40-90%
        unit: '%',
        status: 'healthy',
        threshold: { warning: 80, critical: 95 },
        trend: 'stable',
        lastUpdated: new Date().toISOString()
      },
      {
        id: 'disk',
        name: 'Disk Usage',
        value: 68,
        unit: '%',
        status: 'warning',
        threshold: { warning: 70, critical: 90 },
        trend: 'up',
        lastUpdated: new Date().toISOString()
      },
      {
        id: 'network',
        name: 'Network I/O',
        value: Math.random() * 40 + 10, // 10-50 Mbps
        unit: 'Mbps',
        status: 'healthy',
        threshold: { warning: 80, critical: 100 },
        trend: 'stable',
        lastUpdated: new Date().toISOString()
      },
      {
        id: 'database_connections',
        name: 'DB Connections',
        value: 45,
        unit: 'connections',
        status: 'healthy',
        threshold: { warning: 80, critical: 100 },
        trend: 'down',
        lastUpdated: new Date().toISOString()
      },
      {
        id: 'response_time',
        name: 'Avg Response Time',
        value: 120,
        unit: 'ms',
        status: 'healthy',
        threshold: { warning: 500, critical: 1000 },
        trend: 'stable',
        lastUpdated: new Date().toISOString()
      }
    ];

    // Update status based on thresholds
    mockMetrics.forEach(metric => {
      if (metric.value >= metric.threshold.critical) {
        metric.status = 'critical';
      } else if (metric.value >= metric.threshold.warning) {
        metric.status = 'warning';
      } else {
        metric.status = 'healthy';
      }
    });

    // Mock services
    const mockServices: SystemService[] = [
      {
        id: 'web_server',
        name: 'Web Server',
        description: 'Main application server (Nginx)',
        status: 'running',
        uptime: '15 days, 4 hours',
        lastRestart: '2024-01-11T08:00:00Z',
        port: 80,
        version: '1.20.2',
        dependencies: ['database', 'cache']
      },
      {
        id: 'database',
        name: 'Database Server',
        description: 'PostgreSQL database server',
        status: 'running',
        uptime: '25 days, 12 hours',
        lastRestart: '2024-01-01T00:00:00Z',
        port: 5432,
        version: '14.9',
        dependencies: []
      },
      {
        id: 'cache',
        name: 'Redis Cache',
        description: 'In-memory data structure store',
        status: 'running',
        uptime: '15 days, 4 hours',
        lastRestart: '2024-01-11T08:00:00Z',
        port: 6379,
        version: '7.0.12',
        dependencies: []
      },
      {
        id: 'background_jobs',
        name: 'Background Worker',
        description: 'Processes background tasks and jobs',
        status: 'running',
        uptime: '3 days, 6 hours',
        lastRestart: '2024-01-23T02:00:00Z',
        dependencies: ['database', 'cache']
      },
      {
        id: 'backup_service',
        name: 'Backup Service',
        description: 'Automated backup system',
        status: Math.random() > 0.8 ? 'error' : 'running',
        uptime: '15 days, 4 hours',
        lastRestart: '2024-01-11T08:00:00Z',
        dependencies: ['database']
      },
      {
        id: 'monitoring',
        name: 'Monitoring Agent',
        description: 'System monitoring and alerting',
        status: 'running',
        uptime: '15 days, 4 hours',
        lastRestart: '2024-01-11T08:00:00Z',
        dependencies: []
      }
    ];

    // Mock logs
    const mockLogs: SystemLog[] = [
      {
        id: '1',
        timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        level: 'info',
        service: 'web_server',
        message: 'Health check completed successfully',
        details: 'All endpoints responding within normal parameters'
      },
      {
        id: '2',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        level: 'warning',
        service: 'database',
        message: 'High connection count detected',
        details: 'Current connections: 45/100. Consider connection pooling optimization.'
      },
      {
        id: '3',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        level: 'error',
        service: 'backup_service',
        message: 'Backup job failed',
        details: 'Failed to create backup snapshot. Disk space may be insufficient.'
      },
      {
        id: '4',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        level: 'info',
        service: 'cache',
        message: 'Cache cleared successfully',
        details: 'Manual cache clear operation completed'
      },
      {
        id: '5',
        timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
        level: 'critical',
        service: 'monitoring',
        message: 'Disk space critically low',
        details: 'Available disk space: 2.1GB (5% remaining). Immediate action required.'
      }
    ];

    // Mock backup status
    const mockBackups: BackupStatus[] = [
      {
        id: '1',
        name: 'Daily Full Backup',
        type: 'full',
        status: 'completed',
        lastRun: '2024-01-26T02:00:00Z',
        nextRun: '2024-01-27T02:00:00Z',
        size: '2.1 GB',
        duration: '45 minutes'
      },
      {
        id: '2',
        name: 'Hourly Incremental',
        type: 'incremental',
        status: 'completed',
        lastRun: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        nextRun: new Date(Date.now() + 1000 * 60 * 45).toISOString(),
        size: '150 MB',
        duration: '3 minutes'
      },
      {
        id: '3',
        name: 'Weekly Archive',
        type: 'full',
        status: 'scheduled',
        lastRun: '2024-01-21T01:00:00Z',
        nextRun: '2024-01-28T01:00:00Z',
        size: '1.8 GB',
        duration: '38 minutes'
      }
    ];

    // Mock security checks
    const mockSecurityChecks: SecurityCheck[] = [
      {
        id: '1',
        name: 'SSL Certificate',
        category: 'Network Security',
        status: 'passed',
        lastCheck: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        description: 'SSL certificate is valid and properly configured'
      },
      {
        id: '2',
        name: 'Password Policies',
        category: 'Authentication',
        status: 'passed',
        lastCheck: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
        description: 'Password complexity requirements are enforced'
      },
      {
        id: '3',
        name: 'Failed Login Attempts',
        category: 'Authentication',
        status: 'warning',
        lastCheck: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        description: 'Multiple failed login attempts detected',
        recommendation: 'Consider implementing rate limiting or account lockout policies'
      },
      {
        id: '4',
        name: 'Data Encryption',
        category: 'Data Protection',
        status: 'passed',
        lastCheck: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
        description: 'Patient data is properly encrypted at rest and in transit'
      },
      {
        id: '5',
        name: 'Access Controls',
        category: 'Authorization',
        status: 'passed',
        lastCheck: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
        description: 'Role-based access controls are functioning correctly'
      }
    ];

    setMetrics(mockMetrics);
    setServices(mockServices);
    setLogs(mockLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    setBackups(mockBackups);
    setSecurityChecks(mockSecurityChecks);
    setLastRefresh(new Date().toISOString());
    setRefreshing(false);
  };

  const handleRefresh = () => {
    loadSystemData();
    toast.success('System data refreshed');
  };

  const getMetricColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-orange-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'running':
      case 'completed':
      case 'passed':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'critical':
      case 'error':
      case 'failed':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'stopped':
      case 'maintenance':
      case 'scheduled':
        return <Clock className="w-4 h-4 text-gray-600" />;
      default:
        return <Clock className="w-4 h-4 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'running':
      case 'completed':
      case 'passed':
        return 'status-completed';
      case 'warning':
        return 'status-urgent';
      case 'critical':
      case 'error':
      case 'failed':
        return 'status-critical';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-3 h-3 text-red-500" />;
      case 'down': return <TrendingDown className="w-3 h-3 text-green-500" />;
      default: return <div className="w-3 h-3 bg-gray-400 rounded-full" />;
    }
  };

  const getLogLevelColor = (level: string) => {
    switch (level) {
      case 'info': return 'text-blue-600';
      case 'warning': return 'text-orange-600';
      case 'error': return 'text-red-600';
      case 'critical': return 'text-red-700 font-bold';
      default: return 'text-gray-600';
    }
  };

  const systemOverallHealth = () => {
    const healthyCount = metrics.filter(m => m.status === 'healthy').length;
    const warningCount = metrics.filter(m => m.status === 'warning').length;
    const criticalCount = metrics.filter(m => m.status === 'critical').length;
    const runningServices = services.filter(s => s.status === 'running').length;
    
    if (criticalCount > 0) return 'critical';
    if (warningCount > 0) return 'warning';
    if (runningServices / services.length < 0.9) return 'warning';
    return 'healthy';
  };

  const overallHealth = systemOverallHealth();

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="flex items-center gap-2">
              <Activity className="w-6 h-6 text-cb-600" />
              System Health
            </h1>
            <p className="text-muted-foreground">
              Monitor system performance, services, and security status
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm text-muted-foreground">
            Last updated: {formatDateTime(lastRefresh)}
          </div>
          <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </motion.div>

      {/* Overall Health Status */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <Card className={`medical-card border-2 ${
          overallHealth === 'healthy' ? 'border-green-200 bg-green-50/50' :
          overallHealth === 'warning' ? 'border-orange-200 bg-orange-50/50' :
          'border-red-200 bg-red-50/50'
        }`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.div
                  animate={overallHealth === 'critical' ? pulseAnimation : {}}
                  className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    overallHealth === 'healthy' ? 'bg-green-100' :
                    overallHealth === 'warning' ? 'bg-orange-100' :
                    'bg-red-100'
                  }`}
                >
                  {overallHealth === 'healthy' ? (
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  ) : (
                    <AlertTriangle className={`w-8 h-8 ${
                      overallHealth === 'warning' ? 'text-orange-600' : 'text-red-600'
                    }`} />
                  )}
                </motion.div>
                <div>
                  <h2 className={`text-2xl font-bold ${
                    overallHealth === 'healthy' ? 'text-green-800' :
                    overallHealth === 'warning' ? 'text-orange-800' :
                    'text-red-800'
                  }`}>
                    System {overallHealth === 'healthy' ? 'Healthy' : overallHealth === 'warning' ? 'Warning' : 'Critical'}
                  </h2>
                  <p className="text-muted-foreground">
                    {overallHealth === 'healthy' 
                      ? 'All systems operating normally'
                      : overallHealth === 'warning'
                      ? 'Some issues detected - monitoring required'
                      : 'Critical issues require immediate attention'
                    }
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">System Uptime</div>
                <div className="text-2xl font-bold">99.8%</div>
                <div className="text-sm text-muted-foreground">15 days, 4 hours</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.slice(0, 6).map((metric, index) => (
          <motion.div
            key={metric.id}
            custom={index}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
          >
            <Card className="medical-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{metric.name}</h4>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(metric.trend)}
                    <Badge variant="outline" className={getStatusColor(metric.status)}>
                      {getStatusIcon(metric.status)}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className={`text-2xl font-bold ${getMetricColor(metric.status)}`}>
                    {metric.value.toFixed(metric.unit === 'ms' ? 0 : 1)}{metric.unit}
                  </div>
                  <Progress 
                    value={metric.unit === '%' ? metric.value : (metric.value / 100) * 100} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Warning: {metric.threshold.warning}{metric.unit}</span>
                    <span>Critical: {metric.threshold.critical}{metric.unit}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Detailed Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="logs">System Logs</TabsTrigger>
          <TabsTrigger value="backups">Backups</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* All Metrics */}
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-cb-600" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {metrics.map((metric) => (
                  <div key={metric.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div>
                      <div className="font-medium">{metric.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Updated {formatDateTime(metric.lastUpdated)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${getMetricColor(metric.status)}`}>
                        {metric.value.toFixed(metric.unit === 'ms' ? 0 : 1)}{metric.unit}
                      </div>
                      <Badge variant="outline" className={`${getStatusColor(metric.status)} text-xs`}>
                        {metric.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Download className="w-4 h-4 mr-2" />
                  Export System Report
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Restart Services
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Settings className="w-4 h-4 mr-2" />
                  System Configuration
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Bug className="w-4 h-4 mr-2" />
                  Run Diagnostics
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Shield className="w-4 h-4 mr-2" />
                  Security Scan
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Services Tab */}
        <TabsContent value="services" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <Server className="w-5 h-5 text-cb-600" />
                System Services
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Uptime</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Port</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {services.map((service) => (
                    <TableRow key={service.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{service.name}</div>
                          <div className="text-sm text-muted-foreground">{service.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(service.status)}
                          <Badge variant="outline" className={getStatusColor(service.status)}>
                            {service.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>{service.uptime}</TableCell>
                      <TableCell>{service.version || 'N/A'}</TableCell>
                      <TableCell>{service.port || 'N/A'}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">
                            <RefreshCw className="w-3 h-3" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Settings className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Logs Tab */}
        <TabsContent value="logs" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cb-600" />
                System Logs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {logs.map((log) => (
                  <div key={log.id} className="p-3 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs">
                            {log.service}
                          </Badge>
                          <span className={`text-xs font-medium ${getLogLevelColor(log.level)}`}>
                            {log.level.toUpperCase()}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDateTime(log.timestamp)}
                          </span>
                        </div>
                        <div className="font-medium">{log.message}</div>
                        {log.details && (
                          <div className="text-sm text-muted-foreground mt-1">{log.details}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backups Tab */}
        <TabsContent value="backups" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-cb-600" />
                Backup Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Backup Job</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Run</TableHead>
                    <TableHead>Next Run</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Duration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {backups.map((backup) => (
                    <TableRow key={backup.id}>
                      <TableCell>
                        <div className="font-medium">{backup.name}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{backup.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(backup.status)}
                          <Badge variant="outline" className={getStatusColor(backup.status)}>
                            {backup.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>{formatDateTime(backup.lastRun)}</TableCell>
                      <TableCell>
                        {backup.nextRun ? formatDateTime(backup.nextRun) : 'N/A'}
                      </TableCell>
                      <TableCell>{backup.size}</TableCell>
                      <TableCell>{backup.duration}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-cb-600" />
                Security Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(
                  securityChecks.reduce((acc, check) => {
                    if (!acc[check.category]) acc[check.category] = [];
                    acc[check.category].push(check);
                    return acc;
                  }, {} as Record<string, SecurityCheck[]>)
                ).map(([category, checks]) => (
                  <div key={category}>
                    <h4 className="font-semibold text-cb-700 mb-3">{category}</h4>
                    <div className="space-y-2">
                      {checks.map((check) => (
                        <div key={check.id} className="p-3 border rounded-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                {getStatusIcon(check.status)}
                                <span className="font-medium">{check.name}</span>
                                <Badge variant="outline" className={getStatusColor(check.status)}>
                                  {check.status}
                                </Badge>
                              </div>
                              <div className="text-sm text-muted-foreground mb-1">
                                {check.description}
                              </div>
                              {check.recommendation && (
                                <div className="text-sm text-orange-600 bg-orange-50 p-2 rounded mt-2">
                                  <strong>Recommendation:</strong> {check.recommendation}
                                </div>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatDateTime(check.lastCheck)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}