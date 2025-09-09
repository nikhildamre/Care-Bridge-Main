import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Alert, AlertDescription } from "./ui/alert";
import { Separator } from "./ui/separator";
import { toast } from "sonner@2.0.3";
import { 
  Shield,
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Eye,
  FileCheck,
  Search,
  Filter,
  RefreshCw,
  Phone,
  Mail,
  Globe,
  Calendar,
  DollarSign,
  User,
  Building,
  FileText,
  Send,
  Download,
  Upload
} from "lucide-react";
import { 
  insuranceApi, 
  type InsuranceProvider, 
  type PatientInsurance, 
  type InsuranceVerification,
  type InsuranceAuthRequest 
} from '../utils/api/insuranceApi';
import { cardVariants } from '../utils/animations';

interface InsuranceManagementProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, data?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

export function InsuranceManagement({ user, patients, onNavigate, onBack, systemStatus }: InsuranceManagementProps) {
  // State management
  const [selectedTab, setSelectedTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  
  // Data states
  const [providers, setProviders] = useState<InsuranceProvider[]>([]);
  const [patientInsurance, setPatientInsurance] = useState<PatientInsurance[]>([]);
  const [verifications, setVerifications] = useState<InsuranceVerification[]>([]);
  const [authRequests, setAuthRequests] = useState<InsuranceAuthRequest[]>([]);
  
  // Filter and search states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProvider, setFilterProvider] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedPatientId, setSelectedPatientId] = useState('all');
  
  // Modal states
  const [showAddProvider, setShowAddProvider] = useState(false);
  const [showAddInsurance, setShowAddInsurance] = useState(false);
  const [showVerifyInsurance, setShowVerifyInsurance] = useState(false);
  const [showAuthRequest, setShowAuthRequest] = useState(false);
  const [showProviderDetails, setShowProviderDetails] = useState(false);
  
  // Form states
  const [selectedProvider, setSelectedProvider] = useState<InsuranceProvider | null>(null);
  const [selectedInsurance, setSelectedInsurance] = useState<PatientInsurance | null>(null);
  const [selectedAuth, setSelectedAuth] = useState<InsuranceAuthRequest | null>(null);
  
  const [newProvider, setNewProvider] = useState({
    name: '',
    type: 'private' as const,
    phone: '',
    email: '',
    website: '',
    address: '',
    auth_required: false,
    copay_required: false,
    coverage_details: ''
  });

  const [newInsurance, setNewInsurance] = useState({
    patient_id: '',
    provider_id: '',
    policy_number: '',
    group_number: '',
    subscriber_name: '',
    relationship_to_subscriber: 'self' as const,
    effective_date: '',
    expiration_date: '',
    copay_amount: '',
    deductible_amount: '',
    is_primary: true,
    is_active: true
  });

  const [authRequestForm, setAuthRequestForm] = useState({
    patient_id: '',
    insurance_id: '',
    service_codes: '',
    service_description: '',
    service_date: '',
    provider_id: '',
    diagnosis_codes: '',
    clinical_notes: ''
  });

  // Animation variants
  const providerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  };

  // Initialize data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      if (systemStatus?.mode === 'demo') {
        // Use mock data for demo mode
        const mockData = insuranceApi.generateMockData();
        setProviders(mockData.providers);
        setPatientInsurance(mockData.patientInsurance);
        setVerifications(mockData.verifications);
        setAuthRequests(mockData.authRequests);
      } else {
        // Load from API
        await Promise.all([
          loadProviders(),
          loadPatientInsurance(),
          loadAuthRequests()
        ]);
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
      toast.error('Failed to load insurance data');
    } finally {
      setLoading(false);
    }
  };

  const loadProviders = async () => {
    try {
      const result = await insuranceApi.getInsuranceProviders();
      if (result.success && result.data) {
        setProviders(result.data.providers || []);
      }
    } catch (error) {
      console.error('Error loading providers:', error);
    }
  };

  const loadPatientInsurance = async () => {
    try {
      // In a real implementation, this would load all patient insurance records
      // For demo, we'll use the mock data
      if (systemStatus?.mode !== 'demo') {
        // API call would go here
      }
    } catch (error) {
      console.error('Error loading patient insurance:', error);
    }
  };

  const loadAuthRequests = async () => {
    try {
      const result = await insuranceApi.getAuthRequests();
      if (result.success && result.data) {
        setAuthRequests(result.data.requests || []);
      }
    } catch (error) {
      console.error('Error loading auth requests:', error);
    }
  };

  // Event handlers
  const handleCreateProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (systemStatus?.mode === 'demo') {
        // Demo mode - add to local state
        const provider: InsuranceProvider = {
          id: `PROV${Date.now()}`,
          ...newProvider,
          created_at: new Date().toISOString()
        };
        setProviders(prev => [...prev, provider]);
        toast.success('Insurance provider added successfully');
      } else {
        const result = await insuranceApi.createInsuranceProvider(newProvider);
        
        if (result.success) {
          toast.success('Insurance provider added successfully');
          await loadProviders();
        } else {
          toast.error(result.error || 'Failed to add provider');
          return;
        }
      }

      // Reset form and close modal
      setNewProvider({
        name: '',
        type: 'private',
        phone: '',
        email: '',
        website: '',
        address: '',
        auth_required: false,
        copay_required: false,
        coverage_details: ''
      });
      setShowAddProvider(false);
    } catch (error) {
      console.error('Error creating provider:', error);
      toast.error('Failed to add provider');
    } finally {
      setLoading(false);
    }
  };

  const handleAddInsurance = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const insuranceData = {
        ...newInsurance,
        copay_amount: newInsurance.copay_amount ? parseFloat(newInsurance.copay_amount) : undefined,
        deductible_amount: newInsurance.deductible_amount ? parseFloat(newInsurance.deductible_amount) : undefined,
        verification_status: 'pending' as const
      };

      if (systemStatus?.mode === 'demo') {
        // Demo mode - add to local state
        const insurance: PatientInsurance = {
          id: `PI${Date.now()}`,
          ...insuranceData,
          created_at: new Date().toISOString()
        };
        setPatientInsurance(prev => [...prev, insurance]);
        toast.success('Patient insurance added successfully');
      } else {
        const result = await insuranceApi.addPatientInsurance(insuranceData);
        
        if (result.success) {
          toast.success('Patient insurance added successfully');
          await loadPatientInsurance();
        } else {
          toast.error(result.error || 'Failed to add insurance');
          return;
        }
      }

      // Reset form and close modal
      setNewInsurance({
        patient_id: '',
        provider_id: '',
        policy_number: '',
        group_number: '',
        subscriber_name: '',
        relationship_to_subscriber: 'self',
        effective_date: '',
        expiration_date: '',
        copay_amount: '',
        deductible_amount: '',
        is_primary: true,
        is_active: true
      });
      setShowAddInsurance(false);
    } catch (error) {
      console.error('Error adding insurance:', error);
      toast.error('Failed to add insurance');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyInsurance = async (insurance: PatientInsurance) => {
    setLoading(true);
    try {
      if (systemStatus?.mode === 'demo') {
        // Demo mode - simulate verification
        const verification: InsuranceVerification = {
          id: `VER${Date.now()}`,
          patient_insurance_id: insurance.id,
          verification_date: new Date().toISOString(),
          status: 'active',
          eligibility_confirmed: true,
          benefits_confirmed: true,
          copay_amount: insurance.copay_amount,
          deductible_remaining: (insurance.deductible_amount || 0) - (insurance.deductible_met || 0),
          prior_auth_required: false,
          covered_services: ['99213', '99214', '80053'],
          non_covered_services: [],
          verified_by: user.id,
          created_at: new Date().toISOString()
        };
        
        setVerifications(prev => [...prev, verification]);
        
        // Update insurance verification status
        setPatientInsurance(prev =>
          prev.map(ins =>
            ins.id === insurance.id
              ? { ...ins, verification_status: 'verified', verification_date: new Date().toISOString() }
              : ins
          )
        );
        
        toast.success('Insurance verified successfully');
      } else {
        const result = await insuranceApi.verifyInsurance(insurance.id);
        
        if (result.success) {
          toast.success('Insurance verification completed');
          await loadPatientInsurance();
        } else {
          toast.error(result.error || 'Failed to verify insurance');
        }
      }
    } catch (error) {
      console.error('Error verifying insurance:', error);
      toast.error('Failed to verify insurance');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAuthRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const authData = {
        ...authRequestForm,
        service_codes: authRequestForm.service_codes.split(',').map(code => code.trim()),
        diagnosis_codes: authRequestForm.diagnosis_codes.split(',').map(code => code.trim()),
        requested_date: new Date().toISOString(),
        status: 'pending' as const,
        submitted_by: user.id
      };

      if (systemStatus?.mode === 'demo') {
        // Demo mode - add to local state
        const authRequest: InsuranceAuthRequest = {
          id: `AUTH${Date.now()}`,
          ...authData,
          created_at: new Date().toISOString()
        };
        setAuthRequests(prev => [...prev, authRequest]);
        toast.success('Authorization request submitted');
      } else {
        const result = await insuranceApi.createAuthRequest(authData);
        
        if (result.success) {
          toast.success('Authorization request submitted');
          await loadAuthRequests();
        } else {
          toast.error(result.error || 'Failed to submit authorization request');
          return;
        }
      }

      // Reset form and close modal
      setAuthRequestForm({
        patient_id: '',
        insurance_id: '',
        service_codes: '',
        service_description: '',
        service_date: '',
        provider_id: '',
        diagnosis_codes: '',
        clinical_notes: ''
      });
      setShowAuthRequest(false);
    } catch (error) {
      console.error('Error creating auth request:', error);
      toast.error('Failed to submit authorization request');
    } finally {
      setLoading(false);
    }
  };

  // Helper functions
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
      case 'active':
      case 'approved':
        return 'status-completed';
      case 'pending':
      case 'submitted':
        return 'status-routine';
      case 'denied':
      case 'expired':
      case 'inactive':
        return 'status-critical';
      default:
        return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
      case 'active':
      case 'approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'pending':
      case 'submitted':
        return <Clock className="w-4 h-4" />;
      case 'denied':
      case 'expired':
      case 'inactive':
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getProviderTypeIcon = (type: string) => {
    switch (type) {
      case 'government':
        return <Building className="w-4 h-4" />;
      case 'private':
        return <CreditCard className="w-4 h-4" />;
      default:
        return <Shield className="w-4 h-4" />;
    }
  };

  // Filter data
  const filteredProviders = providers.filter(provider =>
    provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    provider.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredInsurance = patientInsurance.filter(insurance => {
    const matchesSearch = searchQuery === '' || 
      insurance.policy_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      insurance.subscriber_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesProvider = filterProvider === 'all' || insurance.provider_id === filterProvider;
    const matchesStatus = filterStatus === 'all' || insurance.verification_status === filterStatus;
    const matchesPatient = selectedPatientId === 'all' || insurance.patient_id === selectedPatientId;
    
    return matchesSearch && matchesProvider && matchesStatus && matchesPatient;
  });

  const filteredAuthRequests = authRequests.filter(request => {
    const matchesSearch = searchQuery === '' ||
      request.service_description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || request.status === filterStatus;
    const matchesPatient = selectedPatientId === 'all' || request.patient_id === selectedPatientId;
    
    return matchesSearch && matchesStatus && matchesPatient;
  });

  // Stats calculations
  const totalInsurancePolicies = patientInsurance.length;
  const verifiedPolicies = patientInsurance.filter(ins => ins.verification_status === 'verified').length;
  const pendingVerification = patientInsurance.filter(ins => ins.verification_status === 'pending').length;
  const expiringSoon = patientInsurance.filter(ins => {
    if (!ins.expiration_date) return false;
    const expirationDate = new Date(ins.expiration_date);
    const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    return expirationDate <= thirtyDaysFromNow;
  }).length;

  const pendingAuthRequests = authRequests.filter(req => req.status === 'pending').length;
  const approvedAuthRequests = authRequests.filter(req => req.status === 'approved').length;

  const statCards = [
    { title: "Total Policies", value: totalInsurancePolicies, icon: Shield, color: "blue" },
    { title: "Verified", value: verifiedPolicies, icon: CheckCircle, color: "green" },
    { title: "Pending Verification", value: pendingVerification, icon: Clock, color: "orange" },
    { title: "Expiring Soon", value: expiringSoon, icon: AlertTriangle, color: "red" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
          >
            <div>
              <h1 className="flex items-center gap-3">
                <Shield className="w-7 h-7 text-primary" />
                <span>Insurance Management</span>
              </h1>
              <p className="text-muted-foreground mt-1">
                Manage insurance providers, patient coverage, and authorization requests
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowAddProvider(true)} disabled={loading}>
                <Plus className="w-4 h-4 mr-2" />
                Add Provider
              </Button>
              <Button variant="outline" onClick={() => setShowAddInsurance(true)} disabled={loading}>
                <Plus className="w-4 h-4 mr-2" />
                Add Insurance
              </Button>
              <Button variant="outline" onClick={loadInitialData} disabled={loading}>
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              custom={index}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              whileHover={{ scale: 1.02, y: -2 }}
            >
              <Card className="medical-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 bg-${stat.color}-100 dark:bg-${stat.color}-900/20 rounded-lg flex items-center justify-center`}>
                      <stat.icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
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
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="providers">Providers</TabsTrigger>
            <TabsTrigger value="patient-insurance">Patient Insurance</TabsTrigger>
            <TabsTrigger value="authorization">Authorization</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Verifications */}
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    Recent Verifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {verifications.slice(0, 5).map((verification) => {
                    const insurance = patientInsurance.find(ins => ins.id === verification.patient_insurance_id);
                    const provider = providers.find(p => p.id === insurance?.provider_id);
                    
                    return (
                      <div key={verification.id} className="p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{insurance?.subscriber_name}</p>
                            <p className="text-sm text-muted-foreground">
                              {provider?.name} • {insurance?.policy_number}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Verified: {new Date(verification.verification_date).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant="outline" className={getStatusColor(verification.status)}>
                            {getStatusIcon(verification.status)}
                            <span className="ml-1 capitalize">{verification.status}</span>
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Pending Authorization Requests */}
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileCheck className="w-5 h-5 text-primary" />
                      Authorization Requests
                    </div>
                    <Badge variant="outline">
                      {pendingAuthRequests} pending
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {authRequests.slice(0, 5).map((request) => {
                    const patient = patients.find(p => p.id === request.patient_id);
                    
                    return (
                      <div key={request.id} className="p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{request.service_description}</p>
                            <p className="text-sm text-muted-foreground">
                              Patient: {patient?.firstName} {patient?.lastName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Service Date: {new Date(request.service_date).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className={getStatusColor(request.status)}>
                              {getStatusIcon(request.status)}
                              <span className="ml-1 capitalize">{request.status}</span>
                            </Badge>
                            {request.auth_number && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Auth: {request.auth_number}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Providers Tab */}
          <TabsContent value="providers" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Building className="w-5 h-5 text-primary" />
                    Insurance Providers
                  </CardTitle>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search providers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AnimatePresence>
                    {filteredProviders.map((provider, index) => (
                      <motion.div
                        key={provider.id}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        variants={providerVariants}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, y: -2 }}
                      >
                        <Card className="medical-card cursor-pointer" onClick={() => {
                          setSelectedProvider(provider);
                          setShowProviderDetails(true);
                        }}>
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center`}>
                                  {getProviderTypeIcon(provider.type)}
                                </div>
                                <div>
                                  <h3 className="font-semibold">{provider.name}</h3>
                                  <Badge variant="outline" className="mt-1">
                                    {provider.type}
                                  </Badge>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </div>
                            
                            <div className="space-y-2 text-sm text-muted-foreground">
                              {provider.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="w-4 h-4" />
                                  <span>{provider.phone}</span>
                                </div>
                              )}
                              {provider.email && (
                                <div className="flex items-center gap-2">
                                  <Mail className="w-4 h-4" />
                                  <span>{provider.email}</span>
                                </div>
                              )}
                              {provider.website && (
                                <div className="flex items-center gap-2">
                                  <Globe className="w-4 h-4" />
                                  <span className="truncate">{provider.website}</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex gap-2 mt-4">
                              {provider.auth_required && (
                                <Badge variant="outline" className="text-xs">
                                  <FileCheck className="w-3 h-3 mr-1" />
                                  Auth Required
                                </Badge>
                              )}
                              {provider.copay_required && (
                                <Badge variant="outline" className="text-xs">
                                  <DollarSign className="w-3 h-3 mr-1" />
                                  Copay
                                </Badge>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Patient Insurance Tab */}
          <TabsContent value="patient-insurance" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-primary" />
                    Patient Insurance Policies
                  </CardTitle>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search policies..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Select value={filterProvider} onValueChange={setFilterProvider}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Filter provider" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Providers</SelectItem>
                        {providers.map((provider) => (
                          <SelectItem key={provider.id} value={provider.id}>
                            {provider.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-40">
                        <SelectValue placeholder="Filter status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="verified">Verified</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="denied">Denied</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Policy Number</TableHead>
                      <TableHead>Effective Date</TableHead>
                      <TableHead>Copay</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInsurance.map((insurance) => {
                      const provider = providers.find(p => p.id === insurance.provider_id);
                      const patient = patients.find(p => p.id === insurance.patient_id);
                      
                      return (
                        <TableRow key={insurance.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(insurance.verification_status)}
                              <Badge variant="outline" className={getStatusColor(insurance.verification_status)}>
                                {insurance.verification_status}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{insurance.subscriber_name}</p>
                              <p className="text-sm text-muted-foreground">
                                {patient?.firstName} {patient?.lastName}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getProviderTypeIcon(provider?.type || 'private')}
                              <span>{provider?.name || 'Unknown'}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{insurance.policy_number}</p>
                              {insurance.group_number && (
                                <p className="text-sm text-muted-foreground">
                                  Group: {insurance.group_number}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p>{new Date(insurance.effective_date).toLocaleDateString()}</p>
                              {insurance.expiration_date && (
                                <p className="text-sm text-muted-foreground">
                                  Expires: {new Date(insurance.expiration_date).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {insurance.copay_amount ? `$${insurance.copay_amount}` : 'N/A'}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleVerifyInsurance(insurance)}
                                disabled={insurance.verification_status === 'verified'}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedInsurance(insurance);
                                  // Open edit modal (would be implemented)
                                }}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Authorization Tab */}
          <TabsContent value="authorization" className="space-y-6">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-primary" />
                    Prior Authorization Requests
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button onClick={() => setShowAuthRequest(true)} disabled={loading}>
                      <Plus className="w-4 h-4 mr-2" />
                      New Auth Request
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Status</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Service Date</TableHead>
                      <TableHead>Requested</TableHead>
                      <TableHead>Auth Number</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAuthRequests.map((request) => {
                      const patient = patients.find(p => p.id === request.patient_id);
                      
                      return (
                        <TableRow key={request.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(request.status)}
                              <Badge variant="outline" className={getStatusColor(request.status)}>
                                {request.status}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="font-medium">
                              {patient?.firstName} {patient?.lastName}
                            </p>
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{request.service_description}</p>
                              <p className="text-sm text-muted-foreground">
                                Codes: {request.service_codes.join(', ')}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            {new Date(request.service_date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {new Date(request.requested_date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {request.auth_number || 'Pending'}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => {
                                  setSelectedAuth(request);
                                  // Open details modal (would be implemented)
                                }}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add Provider Modal */}
      <Dialog open={showAddProvider} onOpenChange={setShowAddProvider}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Insurance Provider</DialogTitle>
            <DialogDescription>
              Add a new insurance provider to the system
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateProvider} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Provider Name</Label>
                <Input
                  id="name"
                  value={newProvider.name}
                  onChange={(e) => setNewProvider(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Blue Cross Blue Shield"
                  required
                />
              </div>
              <div>
                <Label htmlFor="type">Provider Type</Label>
                <Select value={newProvider.type} onValueChange={(value: any) => setNewProvider(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="government">Government</SelectItem>
                    <SelectItem value="self-pay">Self-Pay</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={newProvider.phone}
                  onChange={(e) => setNewProvider(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="1-800-PROVIDER"
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newProvider.email}
                  onChange={(e) => setNewProvider(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="support@provider.com"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                value={newProvider.website}
                onChange={(e) => setNewProvider(prev => ({ ...prev, website: e.target.value }))}
                placeholder="https://www.provider.com"
              />
            </div>
            
            <div>
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={newProvider.address}
                onChange={(e) => setNewProvider(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Provider address"
                rows={2}
              />
            </div>
            
            <div className="flex gap-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="auth_required"
                  checked={newProvider.auth_required}
                  onChange={(e) => setNewProvider(prev => ({ ...prev, auth_required: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="auth_required">Prior Authorization Required</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="copay_required"
                  checked={newProvider.copay_required}
                  onChange={(e) => setNewProvider(prev => ({ ...prev, copay_required: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="copay_required">Copay Required</Label>
              </div>
            </div>
            
            <div>
              <Label htmlFor="coverage_details">Coverage Details</Label>
              <Textarea
                id="coverage_details"
                value={newProvider.coverage_details}
                onChange={(e) => setNewProvider(prev => ({ ...prev, coverage_details: e.target.value }))}
                placeholder="Coverage information and benefits"
                rows={3}
              />
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddProvider(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add Provider'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Insurance Modal */}
      <Dialog open={showAddInsurance} onOpenChange={setShowAddInsurance}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Patient Insurance</DialogTitle>
            <DialogDescription>
              Add insurance coverage for a patient
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddInsurance} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="patient_id">Patient</Label>
                <Select value={newInsurance.patient_id} onValueChange={(value) => setNewInsurance(prev => ({ ...prev, patient_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="provider_id">Insurance Provider</Label>
                <Select value={newInsurance.provider_id} onValueChange={(value) => setNewInsurance(prev => ({ ...prev, provider_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select provider" />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((provider) => (
                      <SelectItem key={provider.id} value={provider.id}>
                        {provider.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="policy_number">Policy Number</Label>
                <Input
                  id="policy_number"
                  value={newInsurance.policy_number}
                  onChange={(e) => setNewInsurance(prev => ({ ...prev, policy_number: e.target.value }))}
                  placeholder="Policy number"
                  required
                />
              </div>
              <div>
                <Label htmlFor="group_number">Group Number</Label>
                <Input
                  id="group_number"
                  value={newInsurance.group_number}
                  onChange={(e) => setNewInsurance(prev => ({ ...prev, group_number: e.target.value }))}
                  placeholder="Group number (optional)"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="subscriber_name">Subscriber Name</Label>
                <Input
                  id="subscriber_name"
                  value={newInsurance.subscriber_name}
                  onChange={(e) => setNewInsurance(prev => ({ ...prev, subscriber_name: e.target.value }))}
                  placeholder="Subscriber name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="relationship">Relationship to Subscriber</Label>
                <Select value={newInsurance.relationship_to_subscriber} onValueChange={(value: any) => setNewInsurance(prev => ({ ...prev, relationship_to_subscriber: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="self">Self</SelectItem>
                    <SelectItem value="spouse">Spouse</SelectItem>
                    <SelectItem value="child">Child</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="effective_date">Effective Date</Label>
                <Input
                  id="effective_date"
                  type="date"
                  value={newInsurance.effective_date}
                  onChange={(e) => setNewInsurance(prev => ({ ...prev, effective_date: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="expiration_date">Expiration Date</Label>
                <Input
                  id="expiration_date"
                  type="date"
                  value={newInsurance.expiration_date}
                  onChange={(e) => setNewInsurance(prev => ({ ...prev, expiration_date: e.target.value }))}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="copay_amount">Copay Amount</Label>
                <Input
                  id="copay_amount"
                  type="number"
                  step="0.01"
                  value={newInsurance.copay_amount}
                  onChange={(e) => setNewInsurance(prev => ({ ...prev, copay_amount: e.target.value }))}
                  placeholder="25.00"
                />
              </div>
              <div>
                <Label htmlFor="deductible_amount">Deductible Amount</Label>
                <Input
                  id="deductible_amount"
                  type="number"
                  step="0.01"
                  value={newInsurance.deductible_amount}
                  onChange={(e) => setNewInsurance(prev => ({ ...prev, deductible_amount: e.target.value }))}
                  placeholder="1000.00"
                />
              </div>
            </div>
            
            <div className="flex gap-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_primary"
                  checked={newInsurance.is_primary}
                  onChange={(e) => setNewInsurance(prev => ({ ...prev, is_primary: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="is_primary">Primary Insurance</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={newInsurance.is_active}
                  onChange={(e) => setNewInsurance(prev => ({ ...prev, is_active: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="is_active">Active</Label>
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddInsurance(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Adding...' : 'Add Insurance'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Authorization Request Modal */}
      <Dialog open={showAuthRequest} onOpenChange={setShowAuthRequest}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>New Prior Authorization Request</DialogTitle>
            <DialogDescription>
              Submit a prior authorization request for services
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateAuthRequest} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="auth_patient_id">Patient</Label>
                <Select value={authRequestForm.patient_id} onValueChange={(value) => setAuthRequestForm(prev => ({ ...prev, patient_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.firstName} {patient.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="auth_insurance_id">Insurance</Label>
                <Select value={authRequestForm.insurance_id} onValueChange={(value) => setAuthRequestForm(prev => ({ ...prev, insurance_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select insurance" />
                  </SelectTrigger>
                  <SelectContent>
                    {patientInsurance
                      .filter(ins => ins.patient_id === authRequestForm.patient_id)
                      .map((insurance) => {
                        const provider = providers.find(p => p.id === insurance.provider_id);
                        return (
                          <SelectItem key={insurance.id} value={insurance.id}>
                            {provider?.name} - {insurance.policy_number}
                          </SelectItem>
                        );
                      })}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="service_description">Service Description</Label>
              <Input
                id="service_description"
                value={authRequestForm.service_description}
                onChange={(e) => setAuthRequestForm(prev => ({ ...prev, service_description: e.target.value }))}
                placeholder="Complex office visit"
                required
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="service_codes">Service Codes</Label>
                <Input
                  id="service_codes"
                  value={authRequestForm.service_codes}
                  onChange={(e) => setAuthRequestForm(prev => ({ ...prev, service_codes: e.target.value }))}
                  placeholder="99215, 80053 (comma separated)"
                  required
                />
              </div>
              <div>
                <Label htmlFor="diagnosis_codes">Diagnosis Codes</Label>
                <Input
                  id="diagnosis_codes"
                  value={authRequestForm.diagnosis_codes}
                  onChange={(e) => setAuthRequestForm(prev => ({ ...prev, diagnosis_codes: e.target.value }))}
                  placeholder="Z00.00, M79.3 (comma separated)"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="service_date">Service Date</Label>
                <Input
                  id="service_date"
                  type="date"
                  value={authRequestForm.service_date}
                  onChange={(e) => setAuthRequestForm(prev => ({ ...prev, service_date: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="auth_provider_id">Provider</Label>
                <Select value={authRequestForm.provider_id} onValueChange={(value) => setAuthRequestForm(prev => ({ ...prev, provider_id: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="D001">Dr. Sarah Johnson</SelectItem>
                    <SelectItem value="D002">Dr. Michael Chen</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="clinical_notes">Clinical Notes</Label>
              <Textarea
                id="clinical_notes"
                value={authRequestForm.clinical_notes}
                onChange={(e) => setAuthRequestForm(prev => ({ ...prev, clinical_notes: e.target.value }))}
                placeholder="Clinical justification for the requested services"
                rows={4}
              />
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAuthRequest(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Request'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Provider Details Modal */}
      <Dialog open={showProviderDetails} onOpenChange={setShowProviderDetails}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedProvider && getProviderTypeIcon(selectedProvider.type)}
              {selectedProvider?.name}
            </DialogTitle>
            <DialogDescription>
              Insurance provider details and information
            </DialogDescription>
          </DialogHeader>
          
          {selectedProvider && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Contact Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground" />
                        <span>{selectedProvider.phone}</span>
                      </div>
                      {selectedProvider.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <span>{selectedProvider.email}</span>
                        </div>
                      )}
                      {selectedProvider.website && (
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-muted-foreground" />
                          <a href={selectedProvider.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                            {selectedProvider.website}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {selectedProvider.address && (
                    <div>
                      <h4 className="font-medium mb-2">Address</h4>
                      <p className="text-sm text-muted-foreground">{selectedProvider.address}</p>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Requirements</h4>
                    <div className="flex flex-col gap-2">
                      <Badge variant="outline" className={selectedProvider.auth_required ? 'status-urgent' : 'status-completed'}>
                        <FileCheck className="w-3 h-3 mr-1" />
                        Prior Auth: {selectedProvider.auth_required ? 'Required' : 'Not Required'}
                      </Badge>
                      <Badge variant="outline" className={selectedProvider.copay_required ? 'status-routine' : 'status-completed'}>
                        <DollarSign className="w-3 h-3 mr-1" />
                        Copay: {selectedProvider.copay_required ? 'Required' : 'Not Required'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Provider Type</h4>
                    <Badge variant="outline">
                      {selectedProvider.type}
                    </Badge>
                  </div>
                </div>
              </div>
              
              {selectedProvider.coverage_details && (
                <div>
                  <h4 className="font-medium mb-2">Coverage Details</h4>
                  <p className="text-sm text-muted-foreground">{selectedProvider.coverage_details}</p>
                </div>
              )}
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProviderDetails(false)}>
              Close
            </Button>
            <Button onClick={() => {
              // Edit provider functionality would go here
              toast.info('Edit provider functionality coming soon...');
            }}>
              <Edit className="w-4 h-4 mr-2" />
              Edit Provider
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}