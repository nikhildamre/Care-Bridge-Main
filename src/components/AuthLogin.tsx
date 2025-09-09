import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import { 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  Building2, 
  Shield, 
  Smartphone,
  ArrowRight,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

interface Hospital {
  id: string;
  name: string;
  logo?: string;
  address: string;
  isActive: boolean;
}

interface AuthLoginProps {
  onLogin?: (credentials: any) => void;
  onForgotPassword?: () => void;
  onSignUp?: () => void;
  hospitals?: Hospital[];
  requireHospitalSelection?: boolean;
}

export function AuthLogin({ 
  onLogin, 
  onForgotPassword, 
  onSignUp,
  hospitals = [
    { id: '1', name: 'General Hospital', address: '123 Medical Center Dr', isActive: true },
    { id: '2', name: 'City Medical Center', address: '456 Healthcare Ave', isActive: true },
    { id: '3', name: 'Regional Health System', address: '789 Wellness Blvd', isActive: true }
  ],
  requireHospitalSelection = true 
}: AuthLoginProps) {
  const [step, setStep] = useState<'hospital' | 'credentials' | '2fa' | 'role'>('hospital');
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Mock user roles after authentication
  const availableRoles = [
    { id: 'admin', name: 'Administrator', description: 'Full system access and management' },
    { id: 'doctor', name: 'Doctor', description: 'Patient care, prescriptions, medical records' },
    { id: 'nurse', name: 'Nurse', description: 'Patient care, vitals, nursing notes' },
    { id: 'receptionist', name: 'Receptionist', description: 'Appointments, check-in, basic billing' },
    { id: 'lab', name: 'Lab Technician', description: 'Lab orders, results, quality control' },
    { id: 'pharmacy', name: 'Pharmacist', description: 'Prescriptions, inventory, dispensing' }
  ];

  const handleHospitalSelect = (hospital: Hospital) => {
    setSelectedHospital(hospital);
    setStep('credentials');
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulate API call
    setTimeout(() => {
      if (email && password) {
        // Simulate 2FA requirement for certain users
        if (email.includes('admin') || email.includes('doctor')) {
          setStep('2fa');
        } else {
          setStep('role');
        }
      } else {
        setError('Please enter valid credentials');
      }
      setLoading(false);
    }, 1000);
  };

  const handle2FASubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFactorCode.length === 6) {
      setStep('role');
    } else {
      setError('Please enter a valid 6-digit code');
    }
  };

  const handleRoleSelect = (roleId: string) => {
    const role = availableRoles.find(r => r.id === roleId);
    if (role) {
      onLogin?.({
        email,
        hospital: selectedHospital,
        role: role,
        timestamp: new Date().toISOString()
      });
    }
  };

  const handleSSOLogin = (provider: string) => {
    // Simulate SSO login
    console.log(`SSO login with ${provider}`);
  };

  if (!requireHospitalSelection || step !== 'hospital') {
    // Skip hospital selection if not required
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cb-50 to-cb-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo and Branding */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-cb-600 rounded-2xl flex items-center justify-center mx-auto">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-cb-900 dark:text-white">CareBridge</h1>
          <p className="text-sm text-muted-foreground">Electronic Patient Records & Hospital Management</p>
        </div>

        {/* Hospital Selection */}
        {requireHospitalSelection && step === 'hospital' && (
          <Card className="medical-card">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Building2 className="w-5 h-5 text-cb-600" />
                Select Hospital
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Choose your healthcare facility to continue
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {hospitals.map((hospital) => (
                <Card
                  key={hospital.id}
                  className={`cursor-pointer transition-all hover:shadow-md border-2 ${
                    hospital.isActive 
                      ? 'hover:border-cb-300 dark:hover:border-cb-600' 
                      : 'opacity-50 cursor-not-allowed'
                  }`}
                  onClick={() => hospital.isActive && handleHospitalSelect(hospital)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="font-medium">{hospital.name}</h3>
                        <p className="text-sm text-muted-foreground">{hospital.address}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {hospital.isActive ? (
                          <Badge variant="secondary" className="status-completed">Active</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-gray-100 text-gray-600">Inactive</Badge>
                        )}
                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Login Credentials */}
        {step === 'credentials' && (
          <Card className="medical-card">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Shield className="w-5 h-5 text-cb-600" />
                Sign In
              </CardTitle>
              {selectedHospital && (
                <div className="text-sm text-muted-foreground">
                  {selectedHospital.name}
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
                  <div className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-sm">{error}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="pl-10 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Signing In...' : 'Sign In'}
                </Button>
              </form>

              <div className="relative">
                <Separator />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="bg-background px-2 text-xs text-muted-foreground">Or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => handleSSOLogin('microsoft')}>
                  Microsoft
                </Button>
                <Button variant="outline" onClick={() => handleSSOLogin('google')}>
                  Google
                </Button>
              </div>

              <div className="text-center space-y-2">
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-sm text-cb-600 hover:text-cb-800 transition-colors"
                >
                  Forgot your password?
                </button>
                <div className="text-sm text-muted-foreground">
                  Need access?{' '}
                  <button
                    type="button"
                    onClick={onSignUp}
                    className="text-cb-600 hover:text-cb-800 transition-colors"
                  >
                    Contact Administrator
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Two-Factor Authentication */}
        {step === '2fa' && (
          <Card className="medical-card">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Smartphone className="w-5 h-5 text-cb-600" />
                Two-Factor Authentication
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Enter the 6-digit code from your authenticator app
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handle2FASubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="2fa-code">Authentication Code</Label>
                  <Input
                    id="2fa-code"
                    type="text"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="text-center text-2xl tracking-widest"
                    maxLength={6}
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={twoFactorCode.length !== 6}>
                  Verify Code
                </Button>
              </form>

              <div className="text-center">
                <button className="text-sm text-cb-600 hover:text-cb-800 transition-colors">
                  Didn't receive a code? Resend
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Role Selection */}
        {step === 'role' && (
          <Card className="medical-card">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                Select Your Role
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Choose your role to access the appropriate dashboard
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {availableRoles.map((role) => (
                <Card
                  key={role.id}
                  className="cursor-pointer transition-all hover:shadow-md border-2 hover:border-cb-300 dark:hover:border-cb-600"
                  onClick={() => handleRoleSelect(role.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="font-medium">{role.name}</h3>
                        <p className="text-sm text-muted-foreground">{role.description}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground space-y-1">
          <p>© 2024 CareBridge Medical Systems</p>
          <p>Secure • HIPAA Compliant • Encrypted</p>
        </div>
      </div>
    </div>
  );
}