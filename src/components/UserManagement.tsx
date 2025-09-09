import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Textarea } from "./ui/textarea";
import { Checkbox } from "./ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { 
  Users,
  UserPlus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Shield,
  UserCheck,
  UserX,
  Crown,
  Mail,
  Phone,
  Calendar,
  Building,
  MoreHorizontal,
  Save,
  X,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Clock
} from "lucide-react";
import { DashboardProps } from '../types';
import { cardVariants, slideInFromRight } from '../utils/animations';
import { getStatusColor, formatDateTime } from '../utils/helpers';
import { toast } from "sonner@2.0.3";

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: {
    id: string;
    name: string;
    permissions: string[];
  };
  department: {
    id: string;
    name: string;
  };
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  notes?: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  userCount: number;
}

interface Permission {
  id: string;
  name: string;
  description: string;
  category: string;
}

interface Department {
  id: string;
  name: string;
  description: string;
  userCount: number;
  managerId?: string;
}

interface UserManagementProps extends DashboardProps {
  onManageUser?: (userId: string) => void;
  onCreateUser?: () => void;
  onViewAuditLogs?: () => void;
}

export function UserManagement({ user, onNavigate, onBack }: UserManagementProps) {
  const [selectedTab, setSelectedTab] = useState('users');
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  
  // Filters and search
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  
  // Modal states
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [showCreateRole, setShowCreateRole] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  
  // Form states
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    roleId: '',
    departmentId: '',
    status: 'active',
    notes: ''
  });
  const [roleForm, setRoleForm] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  useEffect(() => {
    // Load mock data
    loadMockData();
  }, []);

  const loadMockData = () => {
    // Mock permissions
    const mockPermissions: Permission[] = [
      { id: 'read_patients', name: 'Read Patients', description: 'View patient records', category: 'Patients' },
      { id: 'write_patients', name: 'Write Patients', description: 'Create/edit patient records', category: 'Patients' },
      { id: 'delete_patients', name: 'Delete Patients', description: 'Delete patient records', category: 'Patients' },
      { id: 'read_appointments', name: 'Read Appointments', description: 'View appointments', category: 'Scheduling' },
      { id: 'write_appointments', name: 'Write Appointments', description: 'Create/edit appointments', category: 'Scheduling' },
      { id: 'read_prescriptions', name: 'Read Prescriptions', description: 'View prescriptions', category: 'Medical' },
      { id: 'write_prescriptions', name: 'Write Prescriptions', description: 'Create prescriptions', category: 'Medical' },
      { id: 'read_lab_results', name: 'Read Lab Results', description: 'View lab results', category: 'Laboratory' },
      { id: 'write_lab_results', name: 'Write Lab Results', description: 'Enter lab results', category: 'Laboratory' },
      { id: 'read_billing', name: 'Read Billing', description: 'View billing information', category: 'Financial' },
      { id: 'write_billing', name: 'Write Billing', description: 'Create/edit billing records', category: 'Financial' },
      { id: 'admin_users', name: 'Manage Users', description: 'Manage user accounts', category: 'Administration' },
      { id: 'admin_system', name: 'System Administration', description: 'System configuration', category: 'Administration' },
      { id: 'admin_reports', name: 'Generate Reports', description: 'Access all reports', category: 'Administration' }
    ];

    // Mock departments
    const mockDepartments: Department[] = [
      { id: 'cardiology', name: 'Cardiology', description: 'Heart and cardiovascular care', userCount: 8 },
      { id: 'emergency', name: 'Emergency', description: 'Emergency medicine', userCount: 12 },
      { id: 'pediatrics', name: 'Pediatrics', description: 'Children\'s healthcare', userCount: 6 },
      { id: 'orthopedics', name: 'Orthopedics', description: 'Bone and joint care', userCount: 4 },
      { id: 'laboratory', name: 'Laboratory', description: 'Lab services and testing', userCount: 5 },
      { id: 'pharmacy', name: 'Pharmacy', description: 'Medication management', userCount: 3 },
      { id: 'administration', name: 'Administration', description: 'Administrative services', userCount: 7 }
    ];

    // Mock roles
    const mockRoles: Role[] = [
      {
        id: 'doctor',
        name: 'Doctor',
        description: 'Medical practitioners with full clinical access',
        permissions: mockPermissions.filter(p => ['read_patients', 'write_patients', 'read_appointments', 'write_appointments', 'read_prescriptions', 'write_prescriptions', 'read_lab_results'].includes(p.id)),
        userCount: 15
      },
      {
        id: 'nurse',
        name: 'Nurse',
        description: 'Nursing staff with patient care access',
        permissions: mockPermissions.filter(p => ['read_patients', 'write_patients', 'read_appointments', 'read_prescriptions', 'read_lab_results'].includes(p.id)),
        userCount: 22
      },
      {
        id: 'admin',
        name: 'Administrator',
        description: 'System administrators with full access',
        permissions: mockPermissions,
        userCount: 3
      },
      {
        id: 'receptionist',
        name: 'Receptionist',
        description: 'Front desk staff with scheduling access',
        permissions: mockPermissions.filter(p => ['read_patients', 'read_appointments', 'write_appointments', 'read_billing', 'write_billing'].includes(p.id)),
        userCount: 8
      },
      {
        id: 'lab_tech',
        name: 'Lab Technician',
        description: 'Laboratory staff with lab result access',
        permissions: mockPermissions.filter(p => ['read_patients', 'read_lab_results', 'write_lab_results'].includes(p.id)),
        userCount: 5
      },
      {
        id: 'pharmacist',
        name: 'Pharmacist',
        description: 'Pharmacy staff with medication access',
        permissions: mockPermissions.filter(p => ['read_patients', 'read_prescriptions', 'write_prescriptions'].includes(p.id)),
        userCount: 3
      }
    ];

    // Mock users
    const mockUsers: User[] = [
      {
        id: '1',
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@carebridge.com',
        phone: '+1 (555) 123-4567',
        role: mockRoles[0],
        department: mockDepartments[0],
        status: 'active',
        lastLogin: '2024-01-26T09:15:00Z',
        createdAt: '2023-06-15T08:00:00Z',
        updatedAt: '2024-01-26T09:15:00Z',
        createdBy: 'System'
      },
      {
        id: '2',
        name: 'Emily Davis',
        email: 'emily.davis@carebridge.com',
        phone: '+1 (555) 234-5678',
        role: mockRoles[1],
        department: mockDepartments[1],
        status: 'active',
        lastLogin: '2024-01-26T08:30:00Z',
        createdAt: '2023-08-22T10:00:00Z',
        updatedAt: '2024-01-26T08:30:00Z',
        createdBy: 'Admin'
      },
      {
        id: '3',
        name: 'Michael Chen',
        email: 'michael.chen@carebridge.com',
        phone: '+1 (555) 345-6789',
        role: mockRoles[4],
        department: mockDepartments[4],
        status: 'pending',
        createdAt: '2024-01-25T14:00:00Z',
        updatedAt: '2024-01-25T14:00:00Z',
        createdBy: 'HR Admin',
        notes: 'Awaiting orientation completion'
      },
      {
        id: '4',
        name: 'Lisa Rodriguez',
        email: 'lisa.rodriguez@carebridge.com',
        phone: '+1 (555) 456-7890',
        role: mockRoles[5],
        department: mockDepartments[5],
        status: 'suspended',
        lastLogin: '2024-01-20T14:45:00Z',
        createdAt: '2023-04-10T12:00:00Z',
        updatedAt: '2024-01-22T16:00:00Z',
        createdBy: 'Admin',
        notes: 'Suspended pending investigation'
      },
      {
        id: '5',
        name: 'David Wilson',
        email: 'david.wilson@carebridge.com',
        phone: '+1 (555) 567-8901',
        role: mockRoles[3],
        department: mockDepartments[6],
        status: 'active',
        lastLogin: '2024-01-26T07:00:00Z',
        createdAt: '2023-09-05T09:00:00Z',
        updatedAt: '2024-01-26T07:00:00Z',
        createdBy: 'System'
      }
    ];

    setPermissions(mockPermissions);
    setDepartments(mockDepartments);
    setRoles(mockRoles);
    setUsers(mockUsers);
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role.id === roleFilter;
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    const matchesDepartment = departmentFilter === 'all' || u.department.id === departmentFilter;
    
    return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
  });

  const handleCreateUser = () => {
    setUserForm({
      name: '',
      email: '',
      phone: '',
      roleId: '',
      departmentId: '',
      status: 'pending',
      notes: ''
    });
    setShowCreateUser(true);
  };

  const handleEditUser = (userId: string) => {
    const userToEdit = users.find(u => u.id === userId);
    if (userToEdit) {
      setSelectedUser(userToEdit);
      setUserForm({
        name: userToEdit.name,
        email: userToEdit.email,
        phone: userToEdit.phone || '',
        roleId: userToEdit.role.id,
        departmentId: userToEdit.department.id,
        status: userToEdit.status,
        notes: userToEdit.notes || ''
      });
      setShowEditUser(true);
    }
  };

  const handleSaveUser = () => {
    if (!userForm.name || !userForm.email || !userForm.roleId || !userForm.departmentId) {
      toast.error('Please fill in all required fields');
      return;
    }

    const role = roles.find(r => r.id === userForm.roleId);
    const department = departments.find(d => d.id === userForm.departmentId);

    if (!role || !department) {
      toast.error('Invalid role or department selected');
      return;
    }

    if (showCreateUser) {
      // Create new user
      const newUser: User = {
        id: Date.now().toString(),
        name: userForm.name,
        email: userForm.email,
        phone: userForm.phone,
        role,
        department,
        status: userForm.status as any,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: user?.name || 'System',
        notes: userForm.notes
      };
      
      setUsers(prev => [...prev, newUser]);
      toast.success('User created successfully');
    } else if (showEditUser && selectedUser) {
      // Update existing user
      setUsers(prev => prev.map(u => 
        u.id === selectedUser.id 
          ? { 
              ...u, 
              name: userForm.name,
              email: userForm.email,
              phone: userForm.phone,
              role,
              department,
              status: userForm.status as any,
              notes: userForm.notes,
              updatedAt: new Date().toISOString()
            }
          : u
      ));
      toast.success('User updated successfully');
    }

    setShowCreateUser(false);
    setShowEditUser(false);
    setSelectedUser(null);
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      setUsers(prev => prev.filter(u => u.id !== userId));
      toast.success('User deleted successfully');
    }
  };

  const handleToggleUserStatus = (userId: string) => {
    setUsers(prev => prev.map(u => 
      u.id === userId 
        ? { 
            ...u, 
            status: u.status === 'active' ? 'suspended' : 'active',
            updatedAt: new Date().toISOString()
          }
        : u
    ));
    toast.success('User status updated');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'suspended': return <UserX className="w-4 h-4 text-red-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-orange-600" />;
      case 'inactive': return <UserCheck className="w-4 h-4 text-gray-600" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-600" />;
    }
  };

  const userStats = {
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    pending: users.filter(u => u.status === 'pending').length,
    suspended: users.filter(u => u.status === 'suspended').length
  };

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
              <Users className="w-6 h-6 text-cb-600" />
              User Management
            </h1>
            <p className="text-muted-foreground">
              Manage users, roles, and permissions across the system
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCreateUser}>
            <UserPlus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { title: "Total Users", value: userStats.total, icon: Users, color: "blue" },
          { title: "Active Users", value: userStats.active, icon: UserCheck, color: "green" },
          { title: "Pending", value: userStats.pending, icon: Clock, color: "orange" },
          { title: "Suspended", value: userStats.suspended, icon: UserX, color: "red" }
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            custom={index}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
          >
            <Card className="medical-card">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="roles">Roles</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <CardTitle>User Accounts</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="All Roles" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      {roles.map(role => (
                        <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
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
                  {filteredUsers.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={u.avatar} alt={u.name} />
                            <AvatarFallback className="bg-cb-100 text-cb-800">
                              {u.name.split(' ').map(n => n[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{u.name}</div>
                            <div className="text-sm text-muted-foreground">{u.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{u.role.name}</Badge>
                      </TableCell>
                      <TableCell>{u.department.name}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(u.status)}
                          <Badge variant="outline" className={getStatusColor(u.status)}>
                            {u.status}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {u.lastLogin ? formatDateTime(u.lastLogin) : 'Never'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleEditUser(u.id)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleToggleUserStatus(u.id)}
                          >
                            {u.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-destructive"
                            onClick={() => handleDeleteUser(u.id)}
                          >
                            <Trash2 className="w-4 h-4" />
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

        {/* Roles Tab */}
        <TabsContent value="roles" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <div className="flex justify-between items-center">
                <CardTitle>System Roles</CardTitle>
                <Button onClick={() => setShowCreateRole(true)}>
                  <Shield className="w-4 h-4 mr-2" />
                  Create Role
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {roles.map((role) => (
                  <Card key={role.id} className="medical-card">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Crown className="w-5 h-5 text-cb-600" />
                          <h4 className="font-semibold">{role.name}</h4>
                        </div>
                        <Badge variant="outline">{role.userCount} users</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{role.description}</p>
                      <div className="space-y-2">
                        <h5 className="text-sm font-medium">Permissions:</h5>
                        <div className="flex flex-wrap gap-1">
                          {role.permissions.slice(0, 3).map((perm) => (
                            <Badge key={perm.id} variant="secondary" className="text-xs">
                              {perm.name}
                            </Badge>
                          ))}
                          {role.permissions.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{role.permissions.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Departments Tab */}
        <TabsContent value="departments" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle>Departments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {departments.map((dept) => (
                  <Card key={dept.id} className="medical-card">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Building className="w-5 h-5 text-cb-600" />
                          <h4 className="font-semibold">{dept.name}</h4>
                        </div>
                        <Badge variant="outline">{dept.userCount} users</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{dept.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Permissions Tab */}
        <TabsContent value="permissions" className="space-y-6">
          <Card className="medical-card">
            <CardHeader className="medical-header">
              <CardTitle>System Permissions</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.entries(
                permissions.reduce((acc, perm) => {
                  if (!acc[perm.category]) acc[perm.category] = [];
                  acc[perm.category].push(perm);
                  return acc;
                }, {} as Record<string, Permission[]>)
              ).map(([category, perms]) => (
                <div key={category} className="space-y-3 mb-6">
                  <h4 className="font-semibold text-cb-700">{category}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {perms.map((perm) => (
                      <div key={perm.id} className="p-3 bg-muted/50 rounded-lg">
                        <div className="font-medium text-sm">{perm.name}</div>
                        <div className="text-xs text-muted-foreground mt-1">{perm.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create/Edit User Modal */}
      <AnimatePresence>
        {(showCreateUser || showEditUser) && (
          <Dialog open={true} onOpenChange={() => {
            setShowCreateUser(false);
            setShowEditUser(false);
            setSelectedUser(null);
          }}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {showCreateUser ? 'Create New User' : 'Edit User'}
                </DialogTitle>
              </DialogHeader>
              <motion.div 
                variants={slideInFromRight}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="space-y-4 py-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={userForm.name}
                    onChange={(e) => setUserForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter full name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={userForm.email}
                    onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={userForm.phone}
                    onChange={(e) => setUserForm(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="role">Role *</Label>
                    <Select value={userForm.roleId} onValueChange={(value) => setUserForm(prev => ({ ...prev, roleId: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map(role => (
                          <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Department *</Label>
                    <Select value={userForm.departmentId} onValueChange={(value) => setUserForm(prev => ({ ...prev, departmentId: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map(dept => (
                          <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={userForm.status} onValueChange={(value) => setUserForm(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={userForm.notes}
                    onChange={(e) => setUserForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Enter any notes or comments"
                    rows={3}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => {
                    setShowCreateUser(false);
                    setShowEditUser(false);
                    setSelectedUser(null);
                  }}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button onClick={handleSaveUser}>
                    <Save className="w-4 h-4 mr-2" />
                    {showCreateUser ? 'Create User' : 'Save Changes'}
                  </Button>
                </div>
              </motion.div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}