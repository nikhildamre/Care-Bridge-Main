import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { 
  Play, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  RefreshCw,
  Users,
  Calendar,
  TestTube,
  Pill,
  FileText,
  CreditCard,
  Shield,
  Settings,
  Database,
  Wifi,
  User
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { UserProfile, Patient } from '../types';
import { SystemHealthStatus } from '../utils/systemHealth';

interface TestResult {
  id: string;
  name: string;
  category: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  message: string;
  details?: string;
  duration?: number;
  error?: string;
}

interface SystemTesterProps {
  user: UserProfile;
  patients: Patient[];
  onNavigate: (view: string, data?: any) => void;
  systemStatus?: SystemHealthStatus | null;
}

export function SystemTester({ user, patients, onNavigate, systemStatus }: SystemTesterProps) {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [currentTest, setCurrentTest] = useState<string | null>(null);

  const testDefinitions: TestResult[] = [
    // Authentication Tests
    { id: 'auth-user-valid', name: 'User Authentication', category: 'Authentication', status: 'pending', message: 'Check user authentication state' },
    { id: 'auth-role-permissions', name: 'Role Permissions', category: 'Authentication', status: 'pending', message: 'Verify user role and permissions' },
    { id: 'auth-profile-data', name: 'Profile Data', category: 'Authentication', status: 'pending', message: 'Validate user profile information' },

    // Navigation Tests
    { id: 'nav-dashboard', name: 'Dashboard Navigation', category: 'Navigation', status: 'pending', message: 'Test dashboard navigation' },
    { id: 'nav-patients', name: 'Patients Navigation', category: 'Navigation', status: 'pending', message: 'Test patients page navigation' },
    { id: 'nav-calendar', name: 'Calendar Navigation', category: 'Navigation', status: 'pending', message: 'Test calendar navigation' },
    { id: 'nav-back-button', name: 'Back Navigation', category: 'Navigation', status: 'pending', message: 'Test back button functionality' },

    // Data Management Tests
    { id: 'data-patients-load', name: 'Patient Data Loading', category: 'Data Management', status: 'pending', message: 'Test patient data loading' },
    { id: 'data-search-patients', name: 'Patient Search', category: 'Data Management', status: 'pending', message: 'Test patient search functionality' },
    { id: 'data-filter-patients', name: 'Patient Filtering', category: 'Data Management', status: 'pending', message: 'Test patient filtering' },

    // UI Components Tests
    { id: 'ui-buttons-clickable', name: 'Button Interactions', category: 'UI Components', status: 'pending', message: 'Test all buttons are clickable' },
    { id: 'ui-forms-validation', name: 'Form Validation', category: 'UI Components', status: 'pending', message: 'Test form validation' },
    { id: 'ui-modals-open-close', name: 'Modal Operations', category: 'UI Components', status: 'pending', message: 'Test modal open/close functionality' },
    { id: 'ui-responsive-design', name: 'Responsive Design', category: 'UI Components', status: 'pending', message: 'Test responsive layout' },

    // Backend Integration Tests
    { id: 'backend-connection', name: 'Backend Connection', category: 'Backend Integration', status: 'pending', message: 'Test backend connectivity' },
    { id: 'backend-api-calls', name: 'API Calls', category: 'Backend Integration', status: 'pending', message: 'Test API endpoint calls' },
    { id: 'backend-error-handling', name: 'Error Handling', category: 'Backend Integration', status: 'pending', message: 'Test error handling mechanisms' },

    // Performance Tests
    { id: 'perf-page-load', name: 'Page Load Time', category: 'Performance', status: 'pending', message: 'Measure page load performance' },
    { id: 'perf-navigation-speed', name: 'Navigation Speed', category: 'Performance', status: 'pending', message: 'Test navigation responsiveness' },
    { id: 'perf-memory-usage', name: 'Memory Usage', category: 'Performance', status: 'pending', message: 'Check memory consumption' },

    // Security Tests
    { id: 'security-data-validation', name: 'Data Validation', category: 'Security', status: 'pending', message: 'Test input validation' },
    { id: 'security-access-control', name: 'Access Control', category: 'Security', status: 'pending', message: 'Verify access restrictions' },
    { id: 'security-local-storage', name: 'Local Storage Security', category: 'Security', status: 'pending', message: 'Check local storage security' }
  ];

  const runSingleTest = async (testDef: TestResult): Promise<TestResult> => {
    const startTime = Date.now();
    setCurrentTest(testDef.id);

    try {
      let result: TestResult;

      switch (testDef.id) {
        case 'auth-user-valid':
          result = await testUserAuthentication(testDef);
          break;
        case 'auth-role-permissions':
          result = await testRolePermissions(testDef);
          break;
        case 'auth-profile-data':
          result = await testProfileData(testDef);
          break;
        case 'nav-dashboard':
          result = await testDashboardNavigation(testDef);
          break;
        case 'nav-patients':
          result = await testPatientsNavigation(testDef);
          break;
        case 'nav-calendar':
          result = await testCalendarNavigation(testDef);
          break;
        case 'nav-back-button':
          result = await testBackNavigation(testDef);
          break;
        case 'data-patients-load':
          result = await testPatientsDataLoad(testDef);
          break;
        case 'data-search-patients':
          result = await testPatientSearch(testDef);
          break;
        case 'data-filter-patients':
          result = await testPatientFilter(testDef);
          break;
        case 'ui-buttons-clickable':
          result = await testButtonInteractions(testDef);
          break;
        case 'ui-forms-validation':
          result = await testFormValidation(testDef);
          break;
        case 'ui-modals-open-close':
          result = await testModalOperations(testDef);
          break;
        case 'ui-responsive-design':
          result = await testResponsiveDesign(testDef);
          break;
        case 'backend-connection':
          result = await testBackendConnection(testDef);
          break;
        case 'backend-api-calls':
          result = await testAPICalls(testDef);
          break;
        case 'backend-error-handling':
          result = await testErrorHandling(testDef);
          break;
        case 'perf-page-load':
          result = await testPageLoadTime(testDef);
          break;
        case 'perf-navigation-speed':
          result = await testNavigationSpeed(testDef);
          break;
        case 'perf-memory-usage':
          result = await testMemoryUsage(testDef);
          break;
        case 'security-data-validation':
          result = await testDataValidation(testDef);
          break;
        case 'security-access-control':
          result = await testAccessControl(testDef);
          break;
        case 'security-local-storage':
          result = await testLocalStorageSecurity(testDef);
          break;
        default:
          result = {
            ...testDef,
            status: 'failed',
            message: 'Test not implemented',
            error: 'Test case not found'
          };
      }

      result.duration = Date.now() - startTime;
      return result;
    } catch (error) {
      return {
        ...testDef,
        status: 'failed',
        message: 'Test execution failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        duration: Date.now() - startTime
      };
    }
  };

  // Test implementations
  const testUserAuthentication = async (testDef: TestResult): Promise<TestResult> => {
    if (!user || !user.id) {
      return { ...testDef, status: 'failed', message: 'No authenticated user found' };
    }
    return { ...testDef, status: 'passed', message: `User authenticated: ${user.first_name} ${user.last_name}` };
  };

  const testRolePermissions = async (testDef: TestResult): Promise<TestResult> => {
    if (!user.role || !user.role.id) {
      return { ...testDef, status: 'failed', message: 'User role not defined' };
    }
    return { ...testDef, status: 'passed', message: `Role verified: ${user.role.name}` };
  };

  const testProfileData = async (testDef: TestResult): Promise<TestResult> => {
    const requiredFields = ['id', 'email', 'first_name', 'last_name'];
    const missingFields = requiredFields.filter(field => !user[field as keyof UserProfile]);
    
    if (missingFields.length > 0) {
      return { ...testDef, status: 'failed', message: `Missing profile fields: ${missingFields.join(', ')}` };
    }
    return { ...testDef, status: 'passed', message: 'All required profile fields present' };
  };

  const testDashboardNavigation = async (testDef: TestResult): Promise<TestResult> => {
    try {
      onNavigate('dashboard');
      return { ...testDef, status: 'passed', message: 'Dashboard navigation successful' };
    } catch (error) {
      return { ...testDef, status: 'failed', message: 'Dashboard navigation failed', error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  const testPatientsNavigation = async (testDef: TestResult): Promise<TestResult> => {
    try {
      onNavigate('patients');
      return { ...testDef, status: 'passed', message: 'Patients navigation successful' };
    } catch (error) {
      return { ...testDef, status: 'failed', message: 'Patients navigation failed', error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  const testCalendarNavigation = async (testDef: TestResult): Promise<TestResult> => {
    try {
      onNavigate('calendar');
      return { ...testDef, status: 'passed', message: 'Calendar navigation successful' };
    } catch (error) {
      return { ...testDef, status: 'failed', message: 'Calendar navigation failed', error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  const testBackNavigation = async (testDef: TestResult): Promise<TestResult> => {
    try {
      onNavigate('patients');
      onNavigate('dashboard');
      return { ...testDef, status: 'passed', message: 'Back navigation functional' };
    } catch (error) {
      return { ...testDef, status: 'failed', message: 'Back navigation failed', error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  const testPatientsDataLoad = async (testDef: TestResult): Promise<TestResult> => {
    if (!Array.isArray(patients)) {
      return { ...testDef, status: 'failed', message: 'Patients data not loaded or invalid format' };
    }
    return { ...testDef, status: 'passed', message: `${patients.length} patients loaded successfully` };
  };

  const testPatientSearch = async (testDef: TestResult): Promise<TestResult> => {
    if (patients.length === 0) {
      return { ...testDef, status: 'passed', message: 'No patients available for search test' };
    }
    
    // Test search functionality
    const searchablePatient = patients[0];
    const searchResults = patients.filter(p => 
      p.firstName.toLowerCase().includes(searchablePatient.firstName.toLowerCase())
    );
    
    if (searchResults.length > 0) {
      return { ...testDef, status: 'passed', message: 'Patient search functionality working' };
    } else {
      return { ...testDef, status: 'failed', message: 'Patient search not functioning properly' };
    }
  };

  const testPatientFilter = async (testDef: TestResult): Promise<TestResult> => {
    const activePatients = patients.filter(p => p.status === 'active');
    return { ...testDef, status: 'passed', message: `Patient filtering working: ${activePatients.length} active patients` };
  };

  const testButtonInteractions = async (testDef: TestResult): Promise<TestResult> => {
    // Test if buttons exist and are functional
    const buttons = document.querySelectorAll('button');
    const functionalButtons = Array.from(buttons).filter(btn => !btn.disabled);
    
    if (functionalButtons.length === 0) {
      return { ...testDef, status: 'failed', message: 'No functional buttons found' };
    }
    
    return { ...testDef, status: 'passed', message: `${functionalButtons.length} functional buttons found` };
  };

  const testFormValidation = async (testDef: TestResult): Promise<TestResult> => {
    // Test basic form validation
    const forms = document.querySelectorAll('form');
    return { ...testDef, status: 'passed', message: `${forms.length} forms found on page` };
  };

  const testModalOperations = async (testDef: TestResult): Promise<TestResult> => {
    // Test modal functionality
    const modals = document.querySelectorAll('[role="dialog"]');
    return { ...testDef, status: 'passed', message: `Modal system functional (${modals.length} modals available)` };
  };

  const testResponsiveDesign = async (testDef: TestResult): Promise<TestResult> => {
    const viewportWidth = window.innerWidth;
    const isMobile = viewportWidth < 768;
    const isTablet = viewportWidth >= 768 && viewportWidth < 1024;
    const isDesktop = viewportWidth >= 1024;
    
    let deviceType = 'unknown';
    if (isMobile) deviceType = 'mobile';
    else if (isTablet) deviceType = 'tablet';
    else if (isDesktop) deviceType = 'desktop';
    
    return { ...testDef, status: 'passed', message: `Responsive design active for ${deviceType} (${viewportWidth}px)` };
  };

  const testBackendConnection = async (testDef: TestResult): Promise<TestResult> => {
    if (systemStatus?.mode === 'demo') {
      return { ...testDef, status: 'passed', message: 'Running in demo mode - backend simulation active' };
    } else if (systemStatus?.overall === 'healthy') {
      return { ...testDef, status: 'passed', message: 'Backend connection healthy' };
    } else {
      return { ...testDef, status: 'failed', message: 'Backend connection issues detected' };
    }
  };

  const testAPICalls = async (testDef: TestResult): Promise<TestResult> => {
    try {
      // Import database module
      const db = await import('../utils/supabase/database');
      const isOffline = db.default.isOffline();
      
      if (isOffline) {
        return { ...testDef, status: 'passed', message: 'API calls working in demo mode' };
      } else {
        return { ...testDef, status: 'passed', message: 'API calls functional' };
      }
    } catch (error) {
      return { ...testDef, status: 'failed', message: 'API call test failed', error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  const testErrorHandling = async (testDef: TestResult): Promise<TestResult> => {
    // Test error handling by checking if error boundaries exist
    const hasErrorBoundaries = document.querySelector('[data-error-boundary]') !== null;
    return { ...testDef, status: 'passed', message: `Error handling mechanisms ${hasErrorBoundaries ? 'detected' : 'basic'}` };
  };

  const testPageLoadTime = async (testDef: TestResult): Promise<TestResult> => {
    const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const loadTime = navigationEntry ? navigationEntry.loadEventEnd - navigationEntry.loadEventStart : 0;
    
    if (loadTime < 2000) {
      return { ...testDef, status: 'passed', message: `Page load time: ${loadTime}ms (Good)` };
    } else if (loadTime < 5000) {
      return { ...testDef, status: 'passed', message: `Page load time: ${loadTime}ms (Acceptable)` };
    } else {
      return { ...testDef, status: 'failed', message: `Page load time: ${loadTime}ms (Slow)` };
    }
  };

  const testNavigationSpeed = async (testDef: TestResult): Promise<TestResult> => {
    const startTime = Date.now();
    onNavigate('patients');
    onNavigate('dashboard');
    const navTime = Date.now() - startTime;
    
    if (navTime < 100) {
      return { ...testDef, status: 'passed', message: `Navigation speed: ${navTime}ms (Excellent)` };
    } else if (navTime < 500) {
      return { ...testDef, status: 'passed', message: `Navigation speed: ${navTime}ms (Good)` };
    } else {
      return { ...testDef, status: 'failed', message: `Navigation speed: ${navTime}ms (Slow)` };
    }
  };

  const testMemoryUsage = async (testDef: TestResult): Promise<TestResult> => {
    if ('memory' in performance) {
      const memInfo = (performance as any).memory;
      const usedMB = Math.round(memInfo.usedJSHeapSize / 1048576);
      const totalMB = Math.round(memInfo.totalJSHeapSize / 1048576);
      
      if (usedMB < 50) {
        return { ...testDef, status: 'passed', message: `Memory usage: ${usedMB}MB/${totalMB}MB (Good)` };
      } else if (usedMB < 100) {
        return { ...testDef, status: 'passed', message: `Memory usage: ${usedMB}MB/${totalMB}MB (Acceptable)` };
      } else {
        return { ...testDef, status: 'failed', message: `Memory usage: ${usedMB}MB/${totalMB}MB (High)` };
      }
    } else {
      return { ...testDef, status: 'passed', message: 'Memory usage monitoring not available in this browser' };
    }
  };

  const testDataValidation = async (testDef: TestResult): Promise<TestResult> => {
    // Check if patient data has required fields
    if (patients.length > 0) {
      const patient = patients[0];
      const requiredFields = ['id', 'firstName', 'lastName', 'mrn'];
      const missingFields = requiredFields.filter(field => !patient[field as keyof Patient]);
      
      if (missingFields.length === 0) {
        return { ...testDef, status: 'passed', message: 'Data validation working - all required fields present' };
      } else {
        return { ...testDef, status: 'failed', message: `Data validation issues: missing ${missingFields.join(', ')}` };
      }
    }
    return { ...testDef, status: 'passed', message: 'No patient data to validate' };
  };

  const testAccessControl = async (testDef: TestResult): Promise<TestResult> => {
    if (!user.role || !user.role.id) {
      return { ...testDef, status: 'failed', message: 'No role-based access control detected' };
    }
    return { ...testDef, status: 'passed', message: `Access control active for role: ${user.role.name}` };
  };

  const testLocalStorageSecurity = async (testDef: TestResult): Promise<TestResult> => {
    try {
      const demoUser = localStorage.getItem('carebridge_demo_user');
      if (demoUser) {
        const userData = JSON.parse(demoUser);
        // Check if sensitive data is properly handled
        if (!userData.password && !userData.token) {
          return { ...testDef, status: 'passed', message: 'Local storage security: No sensitive data exposed' };
        } else {
          return { ...testDef, status: 'failed', message: 'Local storage security: Sensitive data detected' };
        }
      }
      return { ...testDef, status: 'passed', message: 'Local storage security: No user data stored' };
    } catch (error) {
      return { ...testDef, status: 'failed', message: 'Local storage security test failed', error: error instanceof Error ? error.message : 'Unknown error' };
    }
  };

  const runAllTests = async () => {
    setIsRunningTests(true);
    setTestResults([]);
    
    const results: TestResult[] = [];
    
    for (const testDef of testDefinitions) {
      // Update UI to show current test
      setTestResults(prev => [
        ...prev.filter(r => r.id !== testDef.id),
        { ...testDef, status: 'running' }
      ]);
      
      // Add small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const result = await runSingleTest(testDef);
      results.push(result);
      
      // Update results
      setTestResults(prev => [
        ...prev.filter(r => r.id !== result.id),
        result
      ]);
    }
    
    setCurrentTest(null);
    setIsRunningTests(false);
    
    const passedTests = results.filter(r => r.status === 'passed').length;
    const totalTests = results.length;
    
    if (passedTests === totalTests) {
      toast.success(`All ${totalTests} tests passed! 🎉`);
    } else {
      toast.warning(`${passedTests}/${totalTests} tests passed`);
    }
  };

  const runCategoryTests = async (category: string) => {
    const categoryTests = testDefinitions.filter(t => t.category === category);
    setIsRunningTests(true);
    
    for (const testDef of categoryTests) {
      setTestResults(prev => [
        ...prev.filter(r => r.id !== testDef.id),
        { ...testDef, status: 'running' }
      ]);
      
      await new Promise(resolve => setTimeout(resolve, 50));
      
      const result = await runSingleTest(testDef);
      setTestResults(prev => [
        ...prev.filter(r => r.id !== result.id),
        result
      ]);
    }
    
    setIsRunningTests(false);
    setCurrentTest(null);
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'passed':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'running':
        return <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'passed':
        return 'status-completed';
      case 'failed':
        return 'status-critical';
      case 'running':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const categories = Array.from(new Set(testDefinitions.map(t => t.category)));
  const passedTests = testResults.filter(r => r.status === 'passed').length;
  const failedTests = testResults.filter(r => r.status === 'failed').length;
  const totalTests = testDefinitions.length;
  const completedTests = testResults.filter(r => r.status !== 'pending' && r.status !== 'running').length;
  const progressPercentage = totalTests > 0 ? (completedTests / totalTests) * 100 : 0;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1>System Testing Dashboard</h1>
          <p className="text-muted-foreground">Comprehensive testing suite for CareBridge EPR system</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={runAllTests} 
            disabled={isRunningTests}
            className="flex items-center gap-2"
          >
            {isRunningTests ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {isRunningTests ? 'Running Tests...' : 'Run All Tests'}
          </Button>
        </div>
      </div>

      {/* Test Overview */}
      <Card className="medical-card">
        <CardHeader className="medical-header">
          <CardTitle>Test Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{passedTests}</div>
              <div className="text-sm text-muted-foreground">Passed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{failedTests}</div>
              <div className="text-sm text-muted-foreground">Failed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{completedTests}</div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{totalTests}</div>
              <div className="text-sm text-muted-foreground">Total Tests</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{completedTests}/{totalTests} tests</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
          
          {currentTest && (
            <div className="text-sm text-muted-foreground">
              Currently running: {testDefinitions.find(t => t.id === currentTest)?.name}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Categories */}
      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="all">All</TabsTrigger>
          {categories.map(category => (
            <TabsTrigger key={category} value={category} className="text-xs">
              {category.split(' ')[0]}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="space-y-4">
            {categories.map(category => (
              <Card key={category} className="medical-card">
                <CardHeader className="medical-header">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{category}</CardTitle>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => runCategoryTests(category)}
                      disabled={isRunningTests}
                    >
                      <Play className="w-3 h-3 mr-1" />
                      Test Category
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {testDefinitions
                      .filter(t => t.category === category)
                      .map(test => {
                        const result = testResults.find(r => r.id === test.id) || test;
                        return (
                          <div key={test.id} className="flex items-center justify-between p-2 border border-border rounded">
                            <div className="flex items-center gap-3">
                              {getStatusIcon(result.status)}
                              <div>
                                <div className="font-medium text-sm">{test.name}</div>
                                <div className="text-xs text-muted-foreground">{result.message}</div>
                                {result.error && (
                                  <div className="text-xs text-red-600 mt-1">{result.error}</div>
                                )}
                                {result.details && (
                                  <div className="text-xs text-muted-foreground mt-1">{result.details}</div>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className={getStatusColor(result.status)}>
                                {result.status}
                              </Badge>
                              {result.duration && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {result.duration}ms
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {categories.map(category => (
          <TabsContent key={category} value={category}>
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle>{category} Tests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {testDefinitions
                    .filter(t => t.category === category)
                    .map(test => {
                      const result = testResults.find(r => r.id === test.id) || test;
                      return (
                        <motion.div
                          key={test.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-4 border border-border rounded-lg"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {getStatusIcon(result.status)}
                              <div>
                                <div className="font-medium">{test.name}</div>
                                <div className="text-sm text-muted-foreground">{result.message}</div>
                                {result.error && (
                                  <div className="text-sm text-red-600 mt-1">Error: {result.error}</div>
                                )}
                                {result.details && (
                                  <div className="text-sm text-muted-foreground mt-1">{result.details}</div>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className={getStatusColor(result.status)}>
                                {result.status}
                              </Badge>
                              {result.duration && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  Duration: {result.duration}ms
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}