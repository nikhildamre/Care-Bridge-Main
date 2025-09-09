import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ScrollArea } from './ui/scroll-area';
import { 
  Shield, 
  Search, 
  Filter, 
  Calendar as CalendarIcon,
  User,
  Activity,
  Eye,
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Database,
  FileText,
  Settings,
  Lock,
  Unlock,
  Edit,
  Trash2,
  Plus
} from 'lucide-react';
import { toast } from "sonner@2.0.3";
import { format } from "date-fns";

interface AuditLogProps {
  userRole: string;
  onExport?: (filters: any) => void;
}

interface AuditEntry {
  id: string;
  timestamp: string;
  user_id: string;
  user_name: string;
  user_role: string;
  action: string;
  resource_type: string;
  resource_id: string;
  ip_address: string;
  user_agent: string;
  status: 'success' | 'failed' | 'warning';
  details: string;
  data_accessed?: string;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
}

const MOCK_AUDIT_DATA: AuditEntry[] = [
  {
    id: '1',
    timestamp: '2024-01-10T10:30:00Z',
    user_id: 'u1',
    user_name: 'Dr. Sarah Smith',
    user_role: 'doctor',
    action: 'VIEW_PATIENT_RECORD',
    resource_type: 'patient',
    resource_id: 'P001',
    ip_address: '192.168.1.100',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    status: 'success',
    details: 'Accessed patient John Doe medical record',
    data_accessed: 'Medical History, Lab Results',
    risk_level: 'low'
  },
  {
    id: '2',
    timestamp: '2024-01-10T10:25:00Z',
    user_id: 'u2',
    user_name: 'Nurse Mary Johnson',
    user_role: 'nurse',
    action: 'UPDATE_VITALS',
    resource_type: 'vitals',
    resource_id: 'V123',
    ip_address: '192.168.1.105',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    status: 'success',
    details: 'Updated patient vital signs',
    risk_level: 'low'
  },
  {
    id: '3',
    timestamp: '2024-01-10T10:20:00Z',
    user_id: 'u3',
    user_name: 'Admin Mike Wilson',
    user_role: 'admin',
    action: 'CREATE_USER',
    resource_type: 'user',
    resource_id: 'U005',
    ip_address: '192.168.1.110',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    status: 'success',
    details: 'Created new user account for Dr. Lisa Brown',
    risk_level: 'medium'
  },
  {
    id: '4',
    timestamp: '2024-01-10T10:15:00Z',
    user_id: 'u4',
    user_name: 'Unknown User',
    user_role: 'unknown',
    action: 'FAILED_LOGIN',
    resource_type: 'authentication',
    resource_id: 'AUTH001',
    ip_address: '203.0.113.45',
    user_agent: 'curl/7.68.0',
    status: 'failed',
    details: 'Multiple failed login attempts',
    risk_level: 'high'
  },
  {
    id: '5',
    timestamp: '2024-01-10T10:10:00Z',
    user_id: 'u1',
    user_name: 'Dr. Sarah Smith',
    user_role: 'doctor',
    action: 'DELETE_PRESCRIPTION',
    resource_type: 'prescription',
    resource_id: 'RX456',
    ip_address: '192.168.1.100',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    status: 'success',
    details: 'Deleted incorrect prescription order',
    risk_level: 'medium'
  },
  {
    id: '6',
    timestamp: '2024-01-10T10:05:00Z',
    user_id: 'u5',
    user_name: 'Pharmacist Tom Davis',
    user_role: 'pharmacist',
    action: 'DISPENSE_MEDICATION',
    resource_type: 'medication',
    resource_id: 'M789',
    ip_address: '192.168.1.120',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    status: 'success',
    details: 'Dispensed medication to patient',
    risk_level: 'low'
  }
];

export function AuditLog({ userRole, onExport }: AuditLogProps) {
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>(MOCK_AUDIT_DATA);
  const [filteredEntries, setFilteredEntries] = useState<AuditEntry[]>(MOCK_AUDIT_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUser, setSelectedUser] = useState('all');
  const [selectedAction, setSelectedAction] = useState('all');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(25);

  // Get unique values for filters
  const uniqueUsers = [...new Set(auditEntries.map(entry => entry.user_name))];
  const uniqueActions = [...new Set(auditEntries.map(entry => entry.action))];

  useEffect(() => {
    let filtered = auditEntries;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(entry =>
        entry.user_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.resource_type.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // User filter
    if (selectedUser !== 'all') {
      filtered = filtered.filter(entry => entry.user_name === selectedUser);
    }

    // Action filter
    if (selectedAction !== 'all') {
      filtered = filtered.filter(entry => entry.action === selectedAction);
    }

    // Risk level filter
    if (selectedRiskLevel !== 'all') {
      filtered = filtered.filter(entry => entry.risk_level === selectedRiskLevel);
    }

    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(entry => entry.status === selectedStatus);
    }

    // Date range filter
    if (dateRange.from) {
      filtered = filtered.filter(entry => new Date(entry.timestamp) >= dateRange.from!);
    }
    if (dateRange.to) {
      filtered = filtered.filter(entry => new Date(entry.timestamp) <= dateRange.to!);
    }

    setFilteredEntries(filtered);
    setCurrentPage(1);
  }, [searchQuery, selectedUser, selectedAction, selectedRiskLevel, selectedStatus, dateRange, auditEntries]);

  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'view_patient_record':
      case 'view':
        return <Eye className="h-4 w-4" />;
      case 'create_user':
      case 'create':
        return <Plus className="h-4 w-4" />;
      case 'update_vitals':
      case 'update':
        return <Edit className="h-4 w-4" />;
      case 'delete_prescription':
      case 'delete':
        return <Trash2 className="h-4 w-4" />;
      case 'failed_login':
        return <Lock className="h-4 w-4" />;
      case 'login':
        return <Unlock className="h-4 w-4" />;
      case 'dispense_medication':
        return <Activity className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'status-completed';
      case 'failed':
        return 'status-critical';
      case 'warning':
        return 'status-urgent';
      default:
        return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'status-completed';
      case 'medium':
        return 'status-routine';
      case 'high':
        return 'status-urgent';
      case 'critical':
        return 'status-critical';
      default:
        return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const handleExport = () => {
    const filters = {
      searchQuery,
      selectedUser,
      selectedAction,
      selectedRiskLevel,
      selectedStatus,
      dateRange
    };
    
    if (onExport) {
      onExport(filters);
    } else {
      // Default export functionality
      const exportData = {
        filters,
        entries: filteredEntries,
        exported_at: new Date().toISOString(),
        exported_by: userRole
      };
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-log-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success('Audit log exported successfully');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedUser('all');
    setSelectedAction('all');
    setSelectedRiskLevel('all');
    setSelectedStatus('all');
    setDateRange({});
  };

  // Pagination
  const totalPages = Math.ceil(filteredEntries.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEntries = filteredEntries.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center">
            <Shield className="h-6 w-6 mr-2 text-primary" />
            Audit Log
          </h1>
          <p className="text-muted-foreground">
            Monitor system access and user activities for compliance and security
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={clearFilters}>
            <Filter className="h-4 w-4 mr-2" />
            Clear Filters
          </Button>
          <Button onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="medical-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Events</p>
                  <p className="text-2xl font-semibold">{filteredEntries.length}</p>
                </div>
                <Activity className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="medical-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Failed Events</p>
                  <p className="text-2xl font-semibold text-destructive">
                    {filteredEntries.filter(e => e.status === 'failed').length}
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="medical-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">High Risk</p>
                  <p className="text-2xl font-semibold text-warning">
                    {filteredEntries.filter(e => ['high', 'critical'].includes(e.risk_level)).length}
                  </p>
                </div>
                <Shield className="h-8 w-8 text-warning" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="medical-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                  <p className="text-2xl font-semibold">
                    {new Set(filteredEntries.map(e => e.user_id)).size}
                  </p>
                </div>
                <User className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <Card className="medical-card">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* User Filter */}
            <Select value={selectedUser} onValueChange={setSelectedUser}>
              <SelectTrigger>
                <SelectValue placeholder="All Users" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                {uniqueUsers.map(user => (
                  <SelectItem key={user} value={user}>{user}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Action Filter */}
            <Select value={selectedAction} onValueChange={setSelectedAction}>
              <SelectTrigger>
                <SelectValue placeholder="All Actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                {uniqueActions.map(action => (
                  <SelectItem key={action} value={action}>
                    {action.replace(/_/g, ' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Risk Level Filter */}
            <Select value={selectedRiskLevel} onValueChange={setSelectedRiskLevel}>
              <SelectTrigger>
                <SelectValue placeholder="All Risk Levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
              </SelectContent>
            </Select>

            {/* Date Range */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-left">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    "Pick a date range"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={dateRange.from}
                  selected={{ from: dateRange.from, to: dateRange.to }}
                  onSelect={(range) => setDateRange(range || {})}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Table */}
      <Card className="medical-card">
        <CardHeader>
          <CardTitle>Audit Events</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Resource</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Risk Level</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>IP Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {paginatedEntries.map((entry, index) => (
                    <motion.tr
                      key={entry.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-muted/50 cursor-pointer"
                    >
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">
                              {format(new Date(entry.timestamp), 'MMM dd, yyyy')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(entry.timestamp), 'HH:mm:ss')}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{entry.user_name}</p>
                            <Badge variant="outline" className="text-xs">
                              {entry.user_role}
                            </Badge>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getActionIcon(entry.action)}
                          <span className="font-medium">
                            {entry.action.replace(/_/g, ' ')}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{entry.resource_type}</p>
                          <p className="text-xs text-muted-foreground">
                            ID: {entry.resource_id}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(entry.status)}>
                          {entry.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getRiskLevelColor(entry.risk_level)}>
                          {entry.risk_level}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm max-w-xs truncate">{entry.details}</p>
                        {entry.data_accessed && (
                          <p className="text-xs text-muted-foreground">
                            Data: {entry.data_accessed}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <p className="text-sm font-mono">{entry.ip_address}</p>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          </ScrollArea>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredEntries.length)} of {filteredEntries.length} entries
              </p>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}