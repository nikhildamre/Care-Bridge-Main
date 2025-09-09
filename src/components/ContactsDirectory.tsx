import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { 
  Users, 
  Search, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Filter,
  UserCheck,
  Calendar,
  MessageSquare,
  Video,
  Shield,
  Stethoscope,
  Activity,
  FlaskConical,
  Pill,
  Settings,
  Eye,
  UserPlus,
  Download,
  Upload
} from "lucide-react";
import { UserProfile } from '../types';
import { cardVariants } from '../utils/animations';
import { toast } from "sonner@2.0.3";

interface StaffMember {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  specialization?: string;
  location: string;
  shift: string;
  status: 'available' | 'busy' | 'offline' | 'on-break';
  avatar?: string;
  extension?: string;
  emergencyContact?: string;
  certifications?: string[];
  bio?: string;
  languages?: string[];
}

interface ContactsDirectoryProps {
  user: UserProfile;
  onNavigate: (view: string, data?: any) => void;
  onBack: (targetView?: string) => void;
}

// Mock staff data
const STAFF_MEMBERS: StaffMember[] = [
  {
    id: 'DOC001',
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@carebridge.com',
    phone: '(555) 123-4567',
    role: 'Doctor',
    department: 'Internal Medicine',
    specialization: 'Cardiology',
    location: 'Building A, Floor 2',
    shift: 'Day Shift (7AM - 7PM)',
    status: 'available',
    extension: '1234',
    certifications: ['Board Certified Internal Medicine', 'Advanced Cardiac Life Support'],
    bio: 'Dr. Johnson specializes in cardiology with over 10 years of experience.',
    languages: ['English', 'Spanish']
  },
  {
    id: 'DOC002',
    firstName: 'Michael',
    lastName: 'Chen',
    email: 'michael.chen@carebridge.com',
    phone: '(555) 234-5678',
    role: 'Doctor',
    department: 'Emergency Medicine',
    specialization: 'Emergency Medicine',
    location: 'Emergency Department',
    shift: 'Night Shift (7PM - 7AM)',
    status: 'busy',
    extension: '9911',
    certifications: ['Emergency Medicine Board Certified', 'Trauma Certification'],
    bio: 'Dr. Chen is an emergency medicine specialist with expertise in trauma care.',
    languages: ['English', 'Mandarin']
  },
  {
    id: 'NUR001',
    firstName: 'Emily',
    lastName: 'Rodriguez',
    email: 'emily.rodriguez@carebridge.com',
    phone: '(555) 345-6789',
    role: 'Nurse',
    department: 'ICU',
    location: 'ICU - Building A, Floor 3',
    shift: 'Day Shift (7AM - 7PM)',
    status: 'available',
    extension: '3456',
    certifications: ['RN License', 'Critical Care Certified'],
    bio: 'Emily is a critical care nurse with specialized training in intensive care.',
    languages: ['English', 'Spanish']
  },
  {
    id: 'LAB001',
    firstName: 'David',
    lastName: 'Wilson',
    email: 'david.wilson@carebridge.com',
    phone: '(555) 456-7890',
    role: 'Lab Technician',
    department: 'Laboratory',
    location: 'Lab - Basement Level',
    shift: 'Day Shift (6AM - 6PM)',
    status: 'available',
    extension: '2222',
    certifications: ['Medical Laboratory Technician', 'Phlebotomy Certified'],
    bio: 'David manages laboratory operations and specimen processing.',
    languages: ['English']
  },
  {
    id: 'PHA001',
    firstName: 'Lisa',
    lastName: 'Thompson',
    email: 'lisa.thompson@carebridge.com',
    phone: '(555) 567-8901',
    role: 'Pharmacist',
    department: 'Pharmacy',
    location: 'Pharmacy - Building A, Floor 1',
    shift: 'Day Shift (8AM - 8PM)',
    status: 'on-break',
    extension: '4444',
    certifications: ['PharmD', 'Clinical Pharmacy Specialist'],
    bio: 'Lisa oversees medication management and patient counseling.',
    languages: ['English', 'French']
  },
  {
    id: 'REC001',
    firstName: 'Amanda',
    lastName: 'Davis',
    email: 'amanda.davis@carebridge.com',
    phone: '(555) 678-9012',
    role: 'Receptionist',
    department: 'Front Desk',
    location: 'Main Lobby',
    shift: 'Day Shift (8AM - 5PM)',
    status: 'available',
    extension: '1111',
    certifications: ['Customer Service Excellence'],
    bio: 'Amanda manages patient check-ins and appointment scheduling.',
    languages: ['English', 'Spanish']
  },
  {
    id: 'ADM001',
    firstName: 'Robert',
    lastName: 'Brown',
    email: 'robert.brown@carebridge.com',
    phone: '(555) 789-0123',
    role: 'Administrator',
    department: 'Administration',
    location: 'Admin Office - Floor 4',
    shift: 'Business Hours (9AM - 5PM)',
    status: 'offline',
    extension: '5555',
    certifications: ['Healthcare Administration', 'HIPAA Compliance'],
    bio: 'Robert oversees hospital operations and administrative functions.',
    languages: ['English']
  }
];

export function ContactsDirectory({ user, onNavigate, onBack }: ContactsDirectoryProps) {
  const [staffMembers] = useState<StaffMember[]>(STAFF_MEMBERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [showStaffDetails, setShowStaffDetails] = useState(false);
  const [activeTab, setActiveTab] = useState('directory');

  const filteredStaff = staffMembers.filter(staff => {
    const matchesSearch = 
      `${staff.firstName} ${staff.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.department.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDepartment = departmentFilter === 'all' || staff.department === departmentFilter;
    const matchesStatus = statusFilter === 'all' || staff.status === statusFilter;
    
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const departments = [...new Set(staffMembers.map(staff => staff.department))];
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800 border-green-200';
      case 'busy': return 'bg-red-100 text-red-800 border-red-200';
      case 'on-break': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'offline': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <div className="w-2 h-2 bg-green-500 rounded-full" />;
      case 'busy': return <div className="w-2 h-2 bg-red-500 rounded-full" />;
      case 'on-break': return <div className="w-2 h-2 bg-yellow-500 rounded-full" />;
      case 'offline': return <div className="w-2 h-2 bg-gray-500 rounded-full" />;
      default: return <div className="w-2 h-2 bg-gray-500 rounded-full" />;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role.toLowerCase()) {
      case 'doctor': return <Stethoscope className="w-4 h-4" />;
      case 'nurse': return <Activity className="w-4 h-4" />;
      case 'lab technician': return <FlaskConical className="w-4 h-4" />;
      case 'pharmacist': return <Pill className="w-4 h-4" />;
      case 'administrator': return <Shield className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  const handleStaffSelect = (staff: StaffMember) => {
    setSelectedStaff(staff);
    setShowStaffDetails(true);
  };

  const handleContact = (staff: StaffMember, method: 'call' | 'email' | 'message') => {
    switch (method) {
      case 'call':
        toast.success(`Calling ${staff.firstName} ${staff.lastName} at ${staff.phone}`);
        break;
      case 'email':
        toast.success(`Opening email to ${staff.email}`);
        break;
      case 'message':
        toast.success(`Opening chat with ${staff.firstName} ${staff.lastName}`);
        break;
    }
  };

  const stats = [
    {
      title: "Total Staff",
      value: staffMembers.length,
      icon: Users,
      color: "blue"
    },
    {
      title: "Available",
      value: staffMembers.filter(s => s.status === 'available').length,
      icon: UserCheck,
      color: "green"
    },
    {
      title: "On Duty",
      value: staffMembers.filter(s => s.status !== 'offline').length,
      icon: Clock,
      color: "orange"
    },
    {
      title: "Departments",
      value: departments.length,
      icon: Settings,
      color: "purple"
    }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h1 className="flex items-center gap-2">
            <Users className="w-6 h-6 text-cb-600" />
            Staff Directory & Contacts
          </h1>
          <p className="text-muted-foreground">
            Find and contact hospital staff members
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button variant="outline">
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          <Button>
            <UserPlus className="w-4 h-4 mr-2" />
            Add Staff
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            custom={index}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            whileHover={{ scale: 1.02, y: -2 }}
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="directory">Staff Directory</TabsTrigger>
          <TabsTrigger value="departments">By Department</TabsTrigger>
          <TabsTrigger value="schedule">Staff Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="directory" className="space-y-6">
          {/* Search and Filters */}
          <Card className="medical-card">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search staff by name, role, department, or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Filter by department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="busy">Busy</SelectItem>
                    <SelectItem value="on-break">On Break</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Staff Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filteredStaff.map((staff, index) => {
                const initials = `${staff.firstName[0]}${staff.lastName[0]}`;
                return (
                  <motion.div
                    key={staff.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -2 }}
                  >
                    <Card className="medical-card cursor-pointer h-full" onClick={() => handleStaffSelect(staff)}>
                      <CardContent className="p-4 space-y-4">
                        {/* Staff Header */}
                        <div className="flex items-center gap-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={staff.avatar} alt={`${staff.firstName} ${staff.lastName}`} />
                            <AvatarFallback className="bg-cb-100 text-cb-800 font-medium">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold truncate">
                              {staff.firstName} {staff.lastName}
                            </h3>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              {getRoleIcon(staff.role)}
                              {staff.role}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className={getStatusColor(staff.status)}>
                                {getStatusIcon(staff.status)}
                                <span className="ml-1 capitalize">{staff.status}</span>
                              </Badge>
                            </div>
                          </div>
                        </div>

                        {/* Staff Info */}
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Settings className="w-3 h-3" />
                            <span>{staff.department}</span>
                          </div>
                          
                          {staff.specialization && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Stethoscope className="w-3 h-3" />
                              <span>{staff.specialization}</span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            <span className="truncate">{staff.location}</span>
                          </div>

                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            <span className="truncate">{staff.shift}</span>
                          </div>
                        </div>

                        {/* Contact Info */}
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="w-3 h-3" />
                            <span>{staff.phone}</span>
                            {staff.extension && (
                              <span className="text-xs bg-muted px-1 rounded">
                                Ext. {staff.extension}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="w-3 h-3" />
                            <span className="truncate">{staff.email}</span>
                          </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex gap-2 pt-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleContact(staff, 'call');
                            }}
                          >
                            <Phone className="w-3 h-3 mr-1" />
                            Call
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleContact(staff, 'email');
                            }}
                          >
                            <Mail className="w-3 h-3 mr-1" />
                            Email
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStaffSelect(staff);
                            }}
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {filteredStaff.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Staff Found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? 'Try adjusting your search criteria.' : 'No staff members match the selected filters.'}
              </p>
              <Button onClick={() => {
                setSearchQuery('');
                setDepartmentFilter('all');
                setStatusFilter('all');
              }}>
                Clear Filters
              </Button>
            </motion.div>
          )}
        </TabsContent>

        <TabsContent value="departments">
          <div className="space-y-6">
            {departments.map(department => {
              const deptStaff = staffMembers.filter(staff => staff.department === department);
              return (
                <Card key={department} className="medical-card">
                  <CardHeader className="medical-header">
                    <CardTitle className="flex items-center justify-between">
                      <span>{department}</span>
                      <Badge variant="outline">{deptStaff.length} staff</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {deptStaff.map(staff => {
                        const initials = `${staff.firstName[0]}${staff.lastName[0]}`;
                        return (
                          <div
                            key={staff.id}
                            className="p-3 border border-border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                            onClick={() => handleStaffSelect(staff)}
                          >
                            <div className="flex items-center gap-3">
                              <Avatar className="w-8 h-8">
                                <AvatarFallback className="bg-cb-100 text-cb-800 text-sm">
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <p className="font-medium text-sm">{staff.firstName} {staff.lastName}</p>
                                <p className="text-xs text-muted-foreground">{staff.role}</p>
                                <div className="flex items-center gap-1 mt-1">
                                  {getStatusIcon(staff.status)}
                                  <span className="text-xs capitalize">{staff.status}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="schedule">
          <Card className="medical-card">
            <CardContent className="p-8 text-center">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Staff Schedule</h3>
              <p className="text-muted-foreground">
                Staff scheduling and shift management coming soon...
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Staff Details Dialog */}
      <Dialog open={showStaffDetails} onOpenChange={setShowStaffDetails}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Staff Details</DialogTitle>
          </DialogHeader>
          {selectedStaff && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={selectedStaff.avatar} alt={`${selectedStaff.firstName} ${selectedStaff.lastName}`} />
                  <AvatarFallback className="bg-cb-100 text-cb-800 text-lg">
                    {selectedStaff.firstName[0]}{selectedStaff.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold">{selectedStaff.firstName} {selectedStaff.lastName}</h3>
                  <p className="text-muted-foreground flex items-center gap-2">
                    {getRoleIcon(selectedStaff.role)}
                    {selectedStaff.role} - {selectedStaff.department}
                  </p>
                  <Badge className={getStatusColor(selectedStaff.status)}>
                    {getStatusIcon(selectedStaff.status)}
                    <span className="ml-1 capitalize">{selectedStaff.status}</span>
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Contact Information</h4>
                    <div className="space-y-2 text-sm">
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        {selectedStaff.phone}
                        {selectedStaff.extension && (
                          <span className="text-xs bg-muted px-2 py-1 rounded">
                            Ext. {selectedStaff.extension}
                          </span>
                        )}
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        {selectedStaff.email}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {selectedStaff.location}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Schedule</h4>
                    <div className="space-y-2 text-sm">
                      <p className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {selectedStaff.shift}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {selectedStaff.specialization && (
                    <div>
                      <h4 className="font-medium mb-2">Specialization</h4>
                      <p className="text-sm text-muted-foreground">{selectedStaff.specialization}</p>
                    </div>
                  )}

                  {selectedStaff.certifications && selectedStaff.certifications.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Certifications</h4>
                      <div className="space-y-1">
                        {selectedStaff.certifications.map((cert, index) => (
                          <Badge key={index} variant="outline" className="text-xs mr-1 mb-1">
                            {cert}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedStaff.languages && selectedStaff.languages.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Languages</h4>
                      <div className="flex flex-wrap gap-1">
                        {selectedStaff.languages.map((lang, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {selectedStaff.bio && (
                <div>
                  <h4 className="font-medium mb-2">About</h4>
                  <p className="text-sm text-muted-foreground">{selectedStaff.bio}</p>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => handleContact(selectedStaff, 'call')}
                  className="flex-1"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Call
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleContact(selectedStaff, 'email')}
                  className="flex-1"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Email
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => handleContact(selectedStaff, 'message')}
                  className="flex-1"
                >
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Message
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => toast.info('Video call functionality coming soon')}
                >
                  <Video className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}