import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { 
  Download, 
  Upload, 
  FileText, 
  Database,
  CheckCircle,
  AlertCircle,
  Clock,
  Users,
  Calendar,
  Pill,
  TestTube,
  CreditCard,
  Shield,
  Settings,
  Filter,
  Search,
  FileDown,
  FileUp,
  RefreshCw
} from 'lucide-react';
import { toast } from "sonner@2.0.3";
import { format } from "date-fns";

interface DataExportImportProps {
  userRole: string;
  onExport?: (config: ExportConfig) => Promise<void>;
  onImport?: (config: ImportConfig) => Promise<void>;
}

interface ExportConfig {
  dataTypes: string[];
  dateRange: {
    from: Date;
    to: Date;
  };
  format: 'json' | 'csv' | 'xml' | 'pdf';
  includeMetadata: boolean;
  compression: boolean;
  filters: Record<string, any>;
}

interface ImportConfig {
  file: File;
  dataType: string;
  format: string;
  validateData: boolean;
  overwriteExisting: boolean;
  createBackup: boolean;
  mappingConfig?: Record<string, string>;
}

interface ExportJob {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  createdAt: string;
  dataTypes: string[];
  recordCount: number;
  fileSize?: string;
  downloadUrl?: string;
  error?: string;
}

interface ImportJob {
  id: string;
  fileName: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  createdAt: string;
  recordsProcessed: number;
  recordsTotal: number;
  validationErrors: string[];
  error?: string;
}

const DATA_TYPES = [
  { id: 'patients', label: 'Patients', icon: Users, description: 'Patient demographics and basic information' },
  { id: 'appointments', label: 'Appointments', icon: Calendar, description: 'Appointment schedules and history' },
  { id: 'medications', label: 'Medications', icon: Pill, description: 'Prescriptions and medication records' },
  { id: 'lab_results', label: 'Lab Results', icon: TestTube, description: 'Laboratory test results and orders' },
  { id: 'billing', label: 'Billing', icon: CreditCard, description: 'Invoices, payments, and insurance claims' },
  { id: 'users', label: 'Users', icon: Shield, description: 'User accounts and permissions' },
  { id: 'audit_logs', label: 'Audit Logs', icon: Shield, description: 'System access and activity logs' },
  { id: 'settings', label: 'Settings', icon: Settings, description: 'System configuration and preferences' }
];

const EXPORT_FORMATS = [
  { id: 'json', label: 'JSON', description: 'JavaScript Object Notation - structured data' },
  { id: 'csv', label: 'CSV', description: 'Comma Separated Values - spreadsheet compatible' },
  { id: 'xml', label: 'XML', description: 'Extensible Markup Language - structured markup' },
  { id: 'pdf', label: 'PDF', description: 'Portable Document Format - printable reports' }
];

export function DataExportImport({ userRole, onExport, onImport }: DataExportImportProps) {
  const [activeTab, setActiveTab] = useState('export');
  const [exportConfig, setExportConfig] = useState<Partial<ExportConfig>>({
    dataTypes: [],
    format: 'json',
    includeMetadata: true,
    compression: true,
    filters: {}
  });
  const [importConfig, setImportConfig] = useState<Partial<ImportConfig>>({
    validateData: true,
    overwriteExisting: false,
    createBackup: true
  });
  const [exportJobs, setExportJobs] = useState<ExportJob[]>([
    {
      id: 'exp_001',
      name: 'Patient Data Export',
      status: 'completed',
      progress: 100,
      createdAt: '2024-01-10T08:00:00Z',
      dataTypes: ['patients', 'appointments'],
      recordCount: 1250,
      fileSize: '15.2 MB',
      downloadUrl: '#'
    },
    {
      id: 'exp_002',
      name: 'Monthly Reports',
      status: 'running',
      progress: 65,
      createdAt: '2024-01-10T09:30:00Z',
      dataTypes: ['billing', 'lab_results'],
      recordCount: 890
    }
  ]);
  const [importJobs, setImportJobs] = useState<ImportJob[]>([
    {
      id: 'imp_001',
      fileName: 'patient_migration.csv',
      status: 'completed',
      progress: 100,
      createdAt: '2024-01-09T14:00:00Z',
      recordsProcessed: 500,
      recordsTotal: 500,
      validationErrors: []
    },
    {
      id: 'imp_002',
      fileName: 'lab_results_batch.json',
      status: 'failed',
      progress: 25,
      createdAt: '2024-01-10T10:00:00Z',
      recordsProcessed: 125,
      recordsTotal: 500,
      validationErrors: ['Invalid date format in row 126', 'Missing required field in row 127'],
      error: 'Data validation failed'
    }
  ]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleExportSubmit = async () => {
    if (!exportConfig.dataTypes || exportConfig.dataTypes.length === 0) {
      toast.error('Please select at least one data type to export');
      return;
    }

    const config: ExportConfig = {
      dataTypes: exportConfig.dataTypes,
      dateRange: exportConfig.dateRange || { from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), to: new Date() },
      format: exportConfig.format || 'json',
      includeMetadata: exportConfig.includeMetadata || false,
      compression: exportConfig.compression || false,
      filters: exportConfig.filters || {}
    };

    try {
      if (onExport) {
        await onExport(config);
      } else {
        // Default export logic
        const newJob: ExportJob = {
          id: `exp_${Date.now()}`,
          name: `Export ${config.dataTypes.join(', ')}`,
          status: 'running',
          progress: 0,
          createdAt: new Date().toISOString(),
          dataTypes: config.dataTypes,
          recordCount: 0
        };

        setExportJobs(prev => [newJob, ...prev]);

        // Simulate export progress
        const interval = setInterval(() => {
          setExportJobs(prev => prev.map(job => {
            if (job.id === newJob.id && job.status === 'running') {
              const newProgress = Math.min(job.progress + 10, 100);
              return {
                ...job,
                progress: newProgress,
                status: newProgress === 100 ? 'completed' : 'running',
                recordCount: Math.floor((newProgress / 100) * 1000),
                fileSize: newProgress === 100 ? '12.5 MB' : undefined,
                downloadUrl: newProgress === 100 ? '#' : undefined
              };
            }
            return job;
          }));
        }, 500);

        setTimeout(() => clearInterval(interval), 5000);
      }

      toast.success('Export job started successfully');
    } catch (error) {
      toast.error('Failed to start export job');
    }
  };

  const handleFileUpload = (file: File) => {
    if (!importConfig.dataType) {
      toast.error('Please select a data type before uploading');
      return;
    }

    const config: ImportConfig = {
      file,
      dataType: importConfig.dataType,
      format: file.name.split('.').pop() || 'unknown',
      validateData: importConfig.validateData || true,
      overwriteExisting: importConfig.overwriteExisting || false,
      createBackup: importConfig.createBackup || true
    };

    const newJob: ImportJob = {
      id: `imp_${Date.now()}`,
      fileName: file.name,
      status: 'running',
      progress: 0,
      createdAt: new Date().toISOString(),
      recordsProcessed: 0,
      recordsTotal: 1000, // This would come from file analysis
      validationErrors: []
    };

    setImportJobs(prev => [newJob, ...prev]);

    // Simulate import progress
    const interval = setInterval(() => {
      setImportJobs(prev => prev.map(job => {
        if (job.id === newJob.id && job.status === 'running') {
          const newProgress = Math.min(job.progress + 8, 100);
          return {
            ...job,
            progress: newProgress,
            status: newProgress === 100 ? 'completed' : 'running',
            recordsProcessed: Math.floor((newProgress / 100) * job.recordsTotal)
          };
        }
        return job;
      }));
    }, 600);

    setTimeout(() => clearInterval(interval), 7500);

    toast.success('Import job started successfully');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'status-completed';
      case 'running':
        return 'status-routine';
      case 'failed':
        return 'status-critical';
      case 'pending':
        return 'bg-gray-50 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'running':
        return <RefreshCw className="h-4 w-4 animate-spin" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center">
            <Database className="h-6 w-6 mr-2 text-primary" />
            Data Export & Import
          </h1>
          <p className="text-muted-foreground">
            Export system data for backup or migrate data from external sources
          </p>
        </div>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="export">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </TabsTrigger>
          <TabsTrigger value="import">
            <Upload className="h-4 w-4 mr-2" />
            Import Data
          </TabsTrigger>
          <TabsTrigger value="jobs">
            <FileText className="h-4 w-4 mr-2" />
            Job History
          </TabsTrigger>
        </TabsList>

        {/* Export Tab */}
        <TabsContent value="export">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="medical-card">
                <CardHeader>
                  <CardTitle>Configure Export</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Data Types Selection */}
                  <div>
                    <label className="text-sm font-medium mb-3 block">Select Data Types</label>
                    <div className="grid grid-cols-2 gap-3">
                      {DATA_TYPES.map((type) => {
                        const Icon = type.icon;
                        const isSelected = exportConfig.dataTypes?.includes(type.id);
                        return (
                          <div
                            key={type.id}
                            className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                              isSelected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                            }`}
                            onClick={() => {
                              const currentTypes = exportConfig.dataTypes || [];
                              const newTypes = isSelected
                                ? currentTypes.filter(t => t !== type.id)
                                : [...currentTypes, type.id];
                              setExportConfig(prev => ({ ...prev, dataTypes: newTypes }));
                            }}
                          >
                            <div className="flex items-center space-x-2">
                              <Icon className="h-4 w-4 text-primary" />
                              <span className="font-medium">{type.label}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{type.description}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <Separator />

                  {/* Export Format */}
                  <div>
                    <label className="text-sm font-medium mb-3 block">Export Format</label>
                    <Select
                      value={exportConfig.format}
                      onValueChange={(value: any) => setExportConfig(prev => ({ ...prev, format: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {EXPORT_FORMATS.map(format => (
                          <SelectItem key={format.id} value={format.id}>
                            <div>
                              <p className="font-medium">{format.label}</p>
                              <p className="text-xs text-muted-foreground">{format.description}</p>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Options */}
                  <div className="space-y-4">
                    <label className="text-sm font-medium">Export Options</label>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="includeMetadata"
                          checked={exportConfig.includeMetadata}
                          onChange={(e) => setExportConfig(prev => ({ ...prev, includeMetadata: e.target.checked }))}
                          className="rounded border-border"
                        />
                        <label htmlFor="includeMetadata" className="text-sm">
                          Include metadata and schema information
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="compression"
                          checked={exportConfig.compression}
                          onChange={(e) => setExportConfig(prev => ({ ...prev, compression: e.target.checked }))}
                          className="rounded border-border"
                        />
                        <label htmlFor="compression" className="text-sm">
                          Compress export files
                        </label>
                      </div>
                    </div>
                  </div>

                  <Button onClick={handleExportSubmit} className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Start Export
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card className="medical-card">
                <CardHeader>
                  <CardTitle>Recent Exports</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {exportJobs.slice(0, 5).map(job => (
                      <div key={job.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium text-sm">{job.name}</p>
                          <Badge className={getStatusColor(job.status)}>
                            {getStatusIcon(job.status)}
                            <span className="ml-1">{job.status}</span>
                          </Badge>
                        </div>
                        {job.status === 'running' && (
                          <Progress value={job.progress} className="mb-2" />
                        )}
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(job.createdAt), 'MMM dd, HH:mm')} • {job.recordCount} records
                        </p>
                        {job.downloadUrl && job.status === 'completed' && (
                          <Button variant="outline" size="sm" className="w-full mt-2">
                            <FileDown className="h-3 w-3 mr-1" />
                            Download ({job.fileSize})
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Import Tab */}
        <TabsContent value="import">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="medical-card">
                <CardHeader>
                  <CardTitle>Configure Import</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Data Type Selection */}
                  <div>
                    <label className="text-sm font-medium mb-3 block">Import Data Type</label>
                    <Select
                      value={importConfig.dataType}
                      onValueChange={(value) => setImportConfig(prev => ({ ...prev, dataType: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select data type to import" />
                      </SelectTrigger>
                      <SelectContent>
                        {DATA_TYPES.map(type => {
                          const Icon = type.icon;
                          return (
                            <SelectItem key={type.id} value={type.id}>
                              <div className="flex items-center space-x-2">
                                <Icon className="h-4 w-4" />
                                <div>
                                  <p className="font-medium">{type.label}</p>
                                  <p className="text-xs text-muted-foreground">{type.description}</p>
                                </div>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="text-sm font-medium mb-3 block">Upload File</label>
                    <div
                      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                        dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                      }`}
                      onDrop={handleDrop}
                      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FileUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="font-medium mb-2">Drop your file here or click to browse</p>
                      <p className="text-sm text-muted-foreground">
                        Supports CSV, JSON, XML files up to 100MB
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv,.json,.xml"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file);
                        }}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {/* Import Options */}
                  <div className="space-y-4">
                    <label className="text-sm font-medium">Import Options</label>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="validateData"
                          checked={importConfig.validateData}
                          onChange={(e) => setImportConfig(prev => ({ ...prev, validateData: e.target.checked }))}
                          className="rounded border-border"
                        />
                        <label htmlFor="validateData" className="text-sm">
                          Validate data before import
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="overwriteExisting"
                          checked={importConfig.overwriteExisting}
                          onChange={(e) => setImportConfig(prev => ({ ...prev, overwriteExisting: e.target.checked }))}
                          className="rounded border-border"
                        />
                        <label htmlFor="overwriteExisting" className="text-sm">
                          Overwrite existing records
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="createBackup"
                          checked={importConfig.createBackup}
                          onChange={(e) => setImportConfig(prev => ({ ...prev, createBackup: e.target.checked }))}
                          className="rounded border-border"
                        />
                        <label htmlFor="createBackup" className="text-sm">
                          Create backup before import
                        </label>
                      </div>
                    </div>
                  </div>

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Data import will modify your system. Always create a backup before importing large datasets.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card className="medical-card">
                <CardHeader>
                  <CardTitle>Recent Imports</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {importJobs.slice(0, 5).map(job => (
                      <div key={job.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium text-sm">{job.fileName}</p>
                          <Badge className={getStatusColor(job.status)}>
                            {getStatusIcon(job.status)}
                            <span className="ml-1">{job.status}</span>
                          </Badge>
                        </div>
                        {job.status === 'running' && (
                          <Progress value={job.progress} className="mb-2" />
                        )}
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(job.createdAt), 'MMM dd, HH:mm')} • 
                          {job.recordsProcessed}/{job.recordsTotal} records
                        </p>
                        {job.validationErrors.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs text-destructive font-medium">
                              {job.validationErrors.length} validation errors
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Jobs Tab */}
        <TabsContent value="jobs">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Export Jobs */}
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Export Jobs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {exportJobs.map(job => (
                    <motion.div
                      key={job.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 border rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium">{job.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(job.createdAt), 'MMM dd, yyyy HH:mm')}
                          </p>
                        </div>
                        <Badge className={getStatusColor(job.status)}>
                          {getStatusIcon(job.status)}
                          <span className="ml-1">{job.status}</span>
                        </Badge>
                      </div>
                      
                      {job.status === 'running' && (
                        <div className="mb-3">
                          <Progress value={job.progress} />
                          <p className="text-xs text-muted-foreground mt-1">
                            {job.progress}% complete • {job.recordCount} records processed
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-sm">
                        <div>
                          <p className="text-muted-foreground">
                            Data: {job.dataTypes.join(', ')}
                          </p>
                          <p className="text-muted-foreground">
                            Records: {job.recordCount.toLocaleString()}
                          </p>
                        </div>
                        {job.downloadUrl && job.fileSize && (
                          <Button variant="outline" size="sm">
                            <Download className="h-3 w-3 mr-1" />
                            {job.fileSize}
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Import Jobs */}
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Import Jobs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {importJobs.map(job => (
                    <motion.div
                      key={job.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 border rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-medium">{job.fileName}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(job.createdAt), 'MMM dd, yyyy HH:mm')}
                          </p>
                        </div>
                        <Badge className={getStatusColor(job.status)}>
                          {getStatusIcon(job.status)}
                          <span className="ml-1">{job.status}</span>
                        </Badge>
                      </div>
                      
                      {job.status === 'running' && (
                        <div className="mb-3">
                          <Progress value={job.progress} />
                          <p className="text-xs text-muted-foreground mt-1">
                            {job.recordsProcessed}/{job.recordsTotal} records processed
                          </p>
                        </div>
                      )}

                      {job.validationErrors.length > 0 && (
                        <Alert className="mb-3">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            {job.validationErrors.length} validation errors found
                          </AlertDescription>
                        </Alert>
                      )}

                      {job.error && (
                        <Alert className="mb-3">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>{job.error}</AlertDescription>
                        </Alert>
                      )}

                      <div className="text-sm text-muted-foreground">
                        <p>Records: {job.recordsProcessed.toLocaleString()} / {job.recordsTotal.toLocaleString()}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}