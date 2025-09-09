import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { InputOTP, InputOTPGroup, InputOTPSlot } from './ui/input-otp';
import { 
  Shield, 
  Smartphone, 
  Key, 
  QrCode,
  CheckCircle,
  AlertCircle,
  Clock,
  Copy,
  RefreshCw,
  Download,
  Eye,
  EyeOff,
  Lock
} from 'lucide-react';
import { toast } from "sonner@2.0.3";

interface TwoFactorAuthProps {
  user: any;
  isEnabled?: boolean;
  onToggle?: (enabled: boolean) => void;
  onBackupCodesGenerated?: (codes: string[]) => void;
}

interface AuthMethod {
  id: string;
  type: 'app' | 'sms' | 'email' | 'hardware';
  name: string;
  description: string;
  enabled: boolean;
  primary: boolean;
  lastUsed?: string;
  icon: React.ComponentType<any>;
}

const AUTH_METHODS: AuthMethod[] = [
  {
    id: 'authenticator_app',
    type: 'app',
    name: 'Authenticator App',
    description: 'Use Google Authenticator, Authy, or similar apps',
    enabled: false,
    primary: false,
    icon: Smartphone
  },
  {
    id: 'sms',
    type: 'sms',
    name: 'SMS Text Message',
    description: 'Receive codes via text message',
    enabled: false,
    primary: false,
    icon: Smartphone
  },
  {
    id: 'email',
    type: 'email',
    name: 'Email',
    description: 'Receive codes via email',
    enabled: false,
    primary: false,
    icon: Key
  }
];

export function TwoFactorAuth({ user, isEnabled = false, onToggle, onBackupCodesGenerated }: TwoFactorAuthProps) {
  const [enabled, setEnabled] = useState(isEnabled);
  const [methods, setMethods] = useState<AuthMethod[]>(AUTH_METHODS);
  const [showSetupDialog, setShowSetupDialog] = useState(false);
  const [setupStep, setSetupStep] = useState<'method' | 'configure' | 'verify' | 'backup'>('method');
  const [selectedMethod, setSelectedMethod] = useState<AuthMethod | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [qrCode] = useState('https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=otpauth://totp/CareBridge:' + user?.email + '?secret=JBSWY3DPEHPK3PXP&issuer=CareBridge');
  const [secretKey] = useState('JBSWY3DPEHPK3PXP');
  const [showSecret, setShowSecret] = useState(false);

  const generateBackupCodes = (): string[] => {
    const codes = [];
    for (let i = 0; i < 10; i++) {
      const code = Array.from({ length: 8 }, () => 
        Math.floor(Math.random() * 10).toString()
      ).join('');
      codes.push(code.match(/.{1,4}/g)?.join('-') || code);
    }
    return codes;
  };

  const handleEnable2FA = () => {
    setShowSetupDialog(true);
    setSetupStep('method');
  };

  const handleDisable2FA = () => {
    setEnabled(false);
    setMethods(prev => prev.map(method => ({ ...method, enabled: false, primary: false })));
    onToggle?.(false);
    toast.success('Two-factor authentication disabled');
  };

  const handleMethodSelect = (method: AuthMethod) => {
    setSelectedMethod(method);
    setSetupStep('configure');
  };

  const handleVerifyCode = () => {
    if (!verificationCode || verificationCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }

    // In a real app, this would verify the code with the server
    if (verificationCode === '123456' || verificationCode.match(/^\d{6}$/)) {
      setMethods(prev => prev.map(method => 
        method.id === selectedMethod?.id 
          ? { ...method, enabled: true, primary: !prev.some(m => m.primary) }
          : method
      ));
      setSetupStep('backup');
      const codes = generateBackupCodes();
      setBackupCodes(codes);
      onBackupCodesGenerated?.(codes);
      toast.success('Verification successful!');
    } else {
      toast.error('Invalid verification code');
    }
  };

  const handleComplete = () => {
    setEnabled(true);
    setShowSetupDialog(false);
    setSetupStep('method');
    setVerificationCode('');
    onToggle?.(true);
    toast.success('Two-factor authentication enabled successfully');
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const downloadBackupCodes = () => {
    const content = `CareBridge Two-Factor Authentication Backup Codes\n\nGenerated: ${new Date().toLocaleString()}\nUser: ${user?.email}\n\nBackup Codes (use each code only once):\n${backupCodes.map((code, i) => `${i + 1}. ${code}`).join('\n')}\n\nKeep these codes in a safe place. You can use them to access your account if you lose access to your authenticator device.`;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `carebridge-backup-codes-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Backup codes downloaded');
  };

  const enabledMethods = methods.filter(m => m.enabled);
  const primaryMethod = methods.find(m => m.primary);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center">
            <Shield className="h-5 w-5 mr-2 text-primary" />
            Two-Factor Authentication
          </h2>
          <p className="text-sm text-muted-foreground">
            Add an extra layer of security to your account
          </p>
        </div>
        <Badge className={enabled ? 'status-completed' : 'bg-gray-50 text-gray-800 border-gray-200'}>
          {enabled ? 'Enabled' : 'Disabled'}
        </Badge>
      </div>

      {/* Status Card */}
      <Card className="medical-card">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-4">
            <div className={`p-3 rounded-full ${enabled ? 'bg-green-100 dark:bg-green-900/20' : 'bg-gray-100 dark:bg-gray-800'}`}>
              <Shield className={`h-6 w-6 ${enabled ? 'text-green-600' : 'text-gray-400'}`} />
            </div>
            <div className="flex-1">
              <h3 className="font-medium">
                {enabled ? 'Two-Factor Authentication is ON' : 'Two-Factor Authentication is OFF'}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                {enabled 
                  ? `Your account is protected with ${enabledMethods.length} authentication method${enabledMethods.length !== 1 ? 's' : ''}.`
                  : 'Your account is only protected by your password. Enable 2FA for better security.'
                }
              </p>
              {enabled && primaryMethod && (
                <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <primaryMethod.icon className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Primary: {primaryMethod.name}</span>
                  </div>
                </div>
              )}
            </div>
            <div>
              {enabled ? (
                <Button variant="outline" onClick={handleDisable2FA}>
                  Disable 2FA
                </Button>
              ) : (
                <Button onClick={handleEnable2FA}>
                  Enable 2FA
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Authentication Methods */}
      {enabled && (
        <Card className="medical-card">
          <CardHeader>
            <CardTitle>Authentication Methods</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {methods.map((method) => {
                const Icon = method.icon;
                return (
                  <motion.div
                    key={method.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 border rounded-lg ${method.enabled ? 'bg-green-50 dark:bg-green-900/10 border-green-200' : 'bg-muted/50'}`}
                  >
                    <div className="flex items-center space-x-4">
                      <Icon className={`h-5 w-5 ${method.enabled ? 'text-green-600' : 'text-muted-foreground'}`} />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium">{method.name}</h4>
                          {method.primary && (
                            <Badge variant="outline" className="text-xs">Primary</Badge>
                          )}
                          {method.enabled && (
                            <Badge className="status-completed text-xs">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Active
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{method.description}</p>
                        {method.lastUsed && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Last used: {method.lastUsed}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        {method.enabled ? (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setMethods(prev => prev.map(m => 
                                m.id === method.id ? { ...m, enabled: false, primary: false } : m
                              ));
                              toast.success(`${method.name} disabled`);
                            }}
                          >
                            Remove
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleMethodSelect(method)}
                          >
                            Setup
                          </Button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Backup Codes */}
      {enabled && backupCodes.length > 0 && (
        <Card className="medical-card">
          <CardHeader>
            <CardTitle>Backup Codes</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert className="mb-4">
              <Key className="h-4 w-4" />
              <AlertDescription>
                Save these backup codes in a safe place. You can use them to access your account if you lose your authenticator device.
              </AlertDescription>
            </Alert>
            
            <div className="flex items-center space-x-2 mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowBackupCodes(!showBackupCodes)}
              >
                {showBackupCodes ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                {showBackupCodes ? 'Hide' : 'Show'} Codes
              </Button>
              <Button variant="outline" size="sm" onClick={downloadBackupCodes}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button variant="outline" size="sm" onClick={() => {
                const newCodes = generateBackupCodes();
                setBackupCodes(newCodes);
                onBackupCodesGenerated?.(newCodes);
                toast.success('New backup codes generated');
              }}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Regenerate
              </Button>
            </div>

            {showBackupCodes && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-2 gap-2"
              >
                {backupCodes.map((code, index) => (
                  <div
                    key={index}
                    className="p-2 bg-muted/50 rounded border font-mono text-sm flex items-center justify-between"
                  >
                    <span>{code}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(code)}
                      className="h-6 w-6 p-0"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </motion.div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Setup Dialog */}
      <Dialog open={showSetupDialog} onOpenChange={setShowSetupDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Setup Two-Factor Authentication
            </DialogTitle>
            <DialogDescription>
              {setupStep === 'method' && 'Choose your preferred authentication method'}
              {setupStep === 'configure' && `Setup ${selectedMethod?.name}`}
              {setupStep === 'verify' && 'Verify your setup'}
              {setupStep === 'backup' && 'Save your backup codes'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Method Selection */}
            {setupStep === 'method' && (
              <div className="space-y-3">
                {AUTH_METHODS.map((method) => {
                  const Icon = method.icon;
                  return (
                    <div
                      key={method.id}
                      className="p-3 border rounded-lg cursor-pointer hover:border-primary/50 transition-colors"
                      onClick={() => handleMethodSelect(method)}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="h-5 w-5 text-primary" />
                        <div>
                          <h4 className="font-medium">{method.name}</h4>
                          <p className="text-sm text-muted-foreground">{method.description}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Configuration */}
            {setupStep === 'configure' && selectedMethod?.type === 'app' && (
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-4">
                    Scan this QR code with your authenticator app:
                  </p>
                  <div className="inline-block p-4 bg-white rounded-lg border">
                    <img src={qrCode} alt="QR Code" className="w-48 h-48" />
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Or enter this secret key manually:
                  </p>
                  <div className="flex items-center space-x-2">
                    <Input
                      value={showSecret ? secretKey : '••••••••••••••••'}
                      readOnly
                      className="font-mono"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowSecret(!showSecret)}
                    >
                      {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(secretKey)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <Button onClick={() => setSetupStep('verify')} className="w-full">
                  Continue to Verification
                </Button>
              </div>
            )}

            {setupStep === 'configure' && selectedMethod?.type === 'sms' && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  We'll send verification codes to your phone number: {user?.phone || '+1 (555) 123-4567'}
                </p>
                <Button onClick={() => setSetupStep('verify')} className="w-full">
                  Send Test Code
                </Button>
              </div>
            )}

            {setupStep === 'configure' && selectedMethod?.type === 'email' && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  We'll send verification codes to your email: {user?.email}
                </p>
                <Button onClick={() => setSetupStep('verify')} className="w-full">
                  Send Test Code
                </Button>
              </div>
            )}

            {/* Verification */}
            {setupStep === 'verify' && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground text-center">
                  Enter the 6-digit code from your {selectedMethod?.name.toLowerCase()}:
                </p>
                
                <div className="flex justify-center">
                  <InputOTP
                    maxLength={6}
                    value={verificationCode}
                    onChange={setVerificationCode}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <div className="flex space-x-2">
                  <Button variant="outline" onClick={() => setSetupStep('configure')} className="flex-1">
                    Back
                  </Button>
                  <Button onClick={handleVerifyCode} className="flex-1">
                    Verify Code
                  </Button>
                </div>
              </div>
            )}

            {/* Backup Codes */}
            {setupStep === 'backup' && (
              <div className="space-y-4">
                <Alert>
                  <Key className="h-4 w-4" />
                  <AlertDescription>
                    Save these backup codes in a safe place. You can use them to access your account if you lose your authenticator device.
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                  {backupCodes.map((code, index) => (
                    <div
                      key={index}
                      className="p-2 bg-muted/50 rounded border font-mono text-sm text-center"
                    >
                      {code}
                    </div>
                  ))}
                </div>

                <div className="flex space-x-2">
                  <Button variant="outline" onClick={downloadBackupCodes} className="flex-1">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                  <Button onClick={handleComplete} className="flex-1">
                    Complete Setup
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}