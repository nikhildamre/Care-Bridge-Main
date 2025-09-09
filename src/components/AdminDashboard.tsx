import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { 
  Users,
  Shield,
  Settings,
  BarChart3,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  UserCheck,
  UserX,
  UserPlus,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Activity,
  Database,
  Server,
  Lock,
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  RefreshCw,
  Bell,
  Monitor,
  HardDrive,
  Cpu,
  TestTube,
  CreditCard
} from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  lastLogin: string;
  createdAt: string;
  avatar?: string;
}

import { DashboardProps } from '../types';

interface AdminDashboardProps extends DashboardProps {
  onManageUser?: (userId: string) => void;
  onCreateUser?: () => void;
  onViewAuditLogs?: () => void;
  onSystemSettings?: () => void;
}

export function AdminDashboard({
  user,
  patients,
  onNavigate,
  onBack,
  onManageUser,
  onCreateUser,
  onViewAuditLogs,
  onSystemSettings
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Mock data
  const systemStats = {
    totalUsers: 247,
    activeUsers: 198,
    pendingApprovals: 12,
    systemUptime: 99.8,
    storageUsed: 68,
    dailyLogins: 156,
    failedLogins: 3,
    criticalAlerts: 2
  };

  const users: User[] = [
    {
      id: '1',
      name: 'Dr. Sarah Johnson',
      email: 'sarah.johnson@hospital.com',
      role: 'Doctor',
      department: 'Cardiology',
      status: 'active',
      lastLogin: '2024-01-26 09:15',
      createdAt: '2023-06-15'
    },
    {
      id: '2',
      name: 'Emily Davis',
      email: 'emily.davis@hospital.com',
      role: 'Nurse',
      department: 'Emergency',
      status: 'active',
      lastLogin: '2024-01-26 08:30',
      createdAt: '2023-08-22'
    },
    {
      id: '3',
      name: 'Michael Chen',
      email: 'michael.chen@hospital.com',
      role: 'Lab Technician',
      department: 'Laboratory',
      status: 'pending',
      lastLogin: 'Never',
      createdAt: '2024-01-25'
    },
    {
      id: '4',
      name: 'Lisa Rodriguez',
      email: 'lisa.rodriguez@hospital.com',
      role: 'Pharmacist',
      department: 'Pharmacy',
      status: 'suspended',
      lastLogin: '2024-01-20 14:45',
      createdAt: '2023-04-10'
    },
    {
      id: '5',
      name: 'David Wilson',
      email: 'david.wilson@hospital.com',
      role: 'Receptionist',
      department: 'Administration',
      status: 'active',
      lastLogin: '2024-01-26 07:00',
      createdAt: '2023-09-05'
    }
  ];

  const auditLogs = [
    {
      id: '1',
      user: 'Dr. Sarah Johnson',
      action: 'Patient record accessed',
      resource: 'Patient #12345',
      timestamp: '2024-01-26 09:15:23',
      ip: '192.168.1.100',
      result: 'Success'
    },
    {
      id: '2',
      user: 'System Admin',
      action: 'User role modified',
      resource: 'Emily Davis',
      timestamp: '2024-01-26 08:45:12',
      ip: '192.168.1.50',
      result: 'Success'
    },
    {
      id: '3',
      user: 'Unknown',
      action: 'Failed login attempt',
      resource: 'admin@hospital.com',
      timestamp: '2024-01-26 08:30:45',
      ip: '203.45.67.89',
      result: 'Failed'
    }
  ];

  const recentActivities = [
    {
      id: '1',
      type: 'user_created',
      message: 'New user Michael Chen registered',
      timestamp: '10 minutes ago',
      status: 'pending'
    },
    {
      id: '2',
      type: 'backup_completed',
      message: 'Daily backup completed successfully',
      timestamp: '2 hours ago',
      status: 'success'
    },
    {
      id: '3',
      type: 'security_alert',
      message: 'Multiple failed login attempts detected',
      timestamp: '3 hours ago',
      status: 'warning'
    },
    {
      id: '4',
      type: 'system_update',
      message: 'Security patches installed',
      timestamp: '1 day ago',
      status: 'success'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'status-completed';
      case 'pending': return 'status-urgent';
      case 'suspended': return 'status-critical';
      case 'inactive': return 'bg-gray-100 text-gray-600 border-gray-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600';
      case 'warning': return 'text-orange-600';
      case 'error': return 'text-red-600';
      default: return 'text-muted-foreground';
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role.toLowerCase() === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            System administration and user management
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => onNavigate?.('users')}>
            <UserPlus className="w-4 h-4 mr-2" />
            User Management
          </Button>
          <Button variant="outline" onClick={() => onNavigate?.('system')}>
            <Activity className="w-4 h-4 mr-2" />
            System Health
          </Button>
          <Button variant="outline" onClick={() => onNavigate?.('reports')}>
            <BarChart3 className="w-4 h-4 mr-2" />
            Reports
          </Button>
        </div>
      </div>

      {/* System Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{systemStats.totalUsers}</p>
                <p className="text-xs text-green-600">+12 this month</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold">{systemStats.activeUsers}</p>
                <p className="text-xs text-muted-foreground">{systemStats.dailyLogins} today</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{systemStats.pendingApprovals}</p>
                <p className="text-xs text-muted-foreground">Approvals needed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="medical-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Server className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">System Uptime</p>
                <p className="text-2xl font-bold">{systemStats.systemUptime}%</p>
                <p className="text-xs text-green-600">Excellent</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="system">System Health</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activities */}
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-cb-600" />
                  Recent Activities
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-0">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="p-4 border-b border-border last:border-b-0">
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 rounded-full mt-2 ${getActivityColor(activity.status)}`} />
                        <div className="flex-1">
                          <p className="text-sm">{activity.message}</p>
                          <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* System Resources */}
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="w-5 h-5 text-cb-600" />
                  System Resources
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <HardDrive className="w-4 h-4" />
                      Storage Usage
                    </span>
                    <span>{systemStats.storageUsed}%</span>
                  </div>
                  <Progress value={systemStats.storageUsed} className="h-2" />
                  <p className="text-xs text-muted-foreground">2.1 TB used of 3 TB total</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <Cpu className="w-4 h-4" />
                      CPU Usage
                    </span>
                    <span>24%</span>
                  </div>
                  <Progress value={24} className="h-2" />
                  <p className="text-xs text-muted-foreground">Average over last 24 hours</p>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <Database className="w-4 h-4" />
                      Database Performance
                    </span>
                    <span className="text-green-600">Optimal</span>
                  </div>
                  <Progress value={95} className="h-2" />
                  <p className="text-xs text-muted-foreground">Response time: 120ms avg</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => onNavigate?.('users')}>
                <UserPlus className="w-6 h-6" />
                <span className="text-xs">User Management</span>
              </Button>
              
              <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => onNavigate?.('reports')}>
                <Download className="w-6 h-6" />
                <span className="text-xs">Reports</span>
              </Button>
              
              <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => onNavigate?.('system')}>
                <Activity className="w-6 h-6" />
                <span className="text-xs">System Health</span>
              </Button>
              
              <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => onNavigate?.('system-testing')}>
                <TestTube className="w-6 h-6" />
                <span className="text-xs">System Testing</span>
              </Button>
              
              <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => onNavigate?.('billing')}>
                <CreditCard className="w-6 h-6" />
                <span className="text-xs">Billing</span>
              </Button>
              
              <Button variant="outline" className="h-20 flex-col gap-2" onClick={() => onNavigate?.('settings')}>
                <Settings className="w-6 h-6" />
                <span className="text-xs">Settings</span>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Management Tab */}
        <TabsContent value="users" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle className="flex items-center justify-between">
                <span>User Management</span>
                <Button onClick={() => onNavigate?.('users')}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Manage Users
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="doctor">Doctor</SelectItem>
                    <SelectItem value="nurse">Nurse</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="receptionist">Receptionist</SelectItem>
                    <SelectItem value="lab technician">Lab Technician</SelectItem>
                    <SelectItem value="pharmacist">Pharmacist</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Users Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Login</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8">
                              <AvatarImage src={user.avatar} alt={user.name} />
                              <AvatarFallback className="bg-cb-100 text-cb-800">
                                {user.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{user.name}</div>
                              <div className="text-sm text-muted-foreground">{user.email}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{user.role}</TableCell>
                        <TableCell>{user.department}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusColor(user.status)}>
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {user.lastLogin}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="sm" onClick={() => onNavigate?.('users', { userId: user.id })}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" className="text-destructive">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Health Tab */}
        <TabsContent value="system" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cb-600" />
                  System Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{systemStats.systemUptime}%</div>
                    <div className="text-sm text-green-600">Uptime</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">120ms</div>
                    <div className="text-sm text-blue-600">Avg Response</div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Database Performance</span>
                    <Badge className="status-completed">Optimal</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">API Response Time</span>
                    <Badge className="status-completed">Good</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Background Jobs</span>
                    <Badge className="status-completed">Running</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-cb-600" />
                  Storage & Backup
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Primary Storage</span>
                    <span>2.1 TB / 3 TB</span>
                  </div>
                  <Progress value={70} className="h-2" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Backup Storage</span>
                    <span>1.8 TB / 5 TB</span>
                  </div>
                  <Progress value={36} className="h-2" />
                </div>

                <div className="pt-2 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Last Backup</span>
                    <span className="text-sm text-green-600">2 hours ago</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Backup Status</span>
                    <Badge className="status-completed">Successful</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-cb-600" />
                  Security Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{systemStats.failedLogins}</div>
                    <div className="text-sm text-red-600">Failed Logins</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{systemStats.criticalAlerts}</div>
                    <div className="text-sm text-orange-600">Critical Alerts</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Two-Factor Authentication</span>
                    <Badge className="status-completed">Enabled</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">SSL Certificate</span>
                    <Badge className="status-completed">Valid</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Firewall Status</span>
                    <Badge className="status-completed">Active</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">HIPAA Compliance</span>
                    <Badge className="status-completed">Compliant</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-cb-600" />
                  Recent Audit Events
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-0">
                  {auditLogs.slice(0, 5).map((log) => (
                    <div key={log.id} className="p-3 border-b border-border last:border-b-0">
                      <div className="space-y-1">
                        <div className="flex justify-between items-start">
                          <span className="text-sm font-medium">{log.action}</span>
                          <Badge variant={log.result === 'Success' ? 'default' : 'destructive'} className="text-xs">
                            {log.result}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {log.user} • {log.timestamp}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          IP: {log.ip}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 border-t border-border">
                  <Button variant="outline" size="sm" className="w-full" onClick={onViewAuditLogs}>
                    View All Audit Logs
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}