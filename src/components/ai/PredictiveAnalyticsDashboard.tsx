import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  Heart, 
  Activity, 
  Shield,
  ChevronRight,
  Clock,
  Target,
  Zap,
  CheckCircle,
  XCircle,
  BarChart3,
  LineChart,
  PieChart
} from 'lucide-react';

interface RiskScore {
  id: string;
  riskType: string;
  score: number;
  confidence: 'low' | 'medium' | 'high' | 'very_high';
  factors: Array<{
    factor: string;
    value: any;
    contribution: number;
  }>;
  calculatedAt: string;
  expiresAt: string;
}

interface PredictiveAlert {
  id: string;
  patientId: string;
  alertType: string;
  severity: 'info' | 'warning' | 'urgent' | 'critical';
  title: string;
  message: string;
  triggeredAt: string;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  isActive: boolean;
  metadata: any;
}

interface CDSRule {
  id: string;
  ruleName: string;
  category: string;
  actionType: string;
  priority: number;
  isActive: boolean;
  evidence_level: string;
}

interface PredictiveAnalyticsDashboardProps {
  patientId?: string;
  onNavigate?: (view: string, data?: any) => void;
}

export const PredictiveAnalyticsDashboard: React.FC<PredictiveAnalyticsDashboardProps> = ({
  patientId,
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState('risk-scores');
  const [riskScores, setRiskScores] = useState<RiskScore[]>([]);
  const [alerts, setAlerts] = useState<PredictiveAlert[]>([]);
  const [cdsRules, setCdsRules] = useState<CDSRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRiskType, setSelectedRiskType] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [patientId]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Simulated data loading
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setRiskScores([
        {
          id: '1',
          riskType: 'sepsis',
          score: 0.75,
          confidence: 'high',
          factors: [
            { factor: 'elevated_temperature', value: '38.9°C', contribution: 0.35 },
            { factor: 'elevated_heart_rate', value: '110 bpm', contribution: 0.25 },
            { factor: 'elevated_wbc', value: '15,000', contribution: 0.15 }
          ],
          calculatedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '2',
          riskType: 'readmission',
          score: 0.45,
          confidence: 'medium',
          factors: [
            { factor: 'length_of_stay', value: '8 days', contribution: 0.20 },
            { factor: 'comorbidities', value: '3', contribution: 0.15 },
            { factor: 'age', value: '72', contribution: 0.10 }
          ],
          calculatedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '3',
          riskType: 'falls',
          score: 0.30,
          confidence: 'medium',
          factors: [
            { factor: 'mobility_score', value: 'Limited', contribution: 0.15 },
            { factor: 'medications', value: '2 sedatives', contribution: 0.10 },
            { factor: 'previous_falls', value: '1 in last year', contribution: 0.05 }
          ],
          calculatedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        }
      ]);

      setAlerts([
        {
          id: '1',
          patientId: patientId || 'demo-patient',
          alertType: 'sepsis_alert',
          severity: 'urgent',
          title: 'High Sepsis Risk Detected',
          message: 'Patient shows elevated sepsis risk (75%). Immediate evaluation recommended.',
          triggeredAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          isActive: true,
          metadata: { riskScore: 0.75, model: 'sepsis-detector-v2' }
        },
        {
          id: '2',
          patientId: patientId || 'demo-patient',
          alertType: 'drug_interaction',
          severity: 'warning',
          title: 'Drug Interaction Warning',
          message: 'Potential interaction detected between Warfarin and Amiodarone.',
          triggeredAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          isActive: true,
          metadata: { drugs: ['Warfarin', 'Amiodarone'], severity: 'major' }
        }
      ]);

      setCdsRules([
        {
          id: '1',
          ruleName: 'Sepsis Early Warning',
          category: 'infection_prevention',
          actionType: 'alert',
          priority: 9,
          isActive: true,
          evidence_level: 'Grade A'
        },
        {
          id: '2',
          ruleName: 'Drug Interaction Check',
          category: 'medication_safety',
          actionType: 'alert',
          priority: 8,
          isActive: true,
          evidence_level: 'Grade A'
        }
      ]);
    } catch (error) {
      console.error('Error loading predictive analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-red-600 bg-red-50 border-red-200';
    if (score >= 0.6) return 'text-orange-600 bg-orange-50 border-orange-200';
    if (score >= 0.4) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-green-600 bg-green-50 border-green-200';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'urgent': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const acknowledgeAlert = async (alertId: string) => {
    try {
      setAlerts(prev => prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, acknowledgedAt: new Date().toISOString(), acknowledgedBy: 'current-user' }
          : alert
      ));
    } catch (error) {
      console.error('Error acknowledging alert:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        >
          <Brain className="h-8 w-8 text-cb-600" />
        </motion.div>
        <span className="ml-3">Loading AI Analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-cb-600" />
            Predictive Analytics Dashboard
          </h2>
          <p className="text-muted-foreground">
            AI-powered clinical decision support and risk prediction
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadData()}
          >
            <Activity className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate?.('ai-models')}
          >
            <Brain className="h-4 w-4 mr-2" />
            AI Models
          </Button>
        </div>
      </div>

      {/* Critical Alerts Banner */}
      <AnimatePresence>
        {alerts.filter(a => a.severity === 'critical' && a.isActive).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertTitle className="text-red-800">Critical Alerts Require Attention</AlertTitle>
              <AlertDescription className="text-red-700">
                {alerts.filter(a => a.severity === 'critical' && a.isActive).length} critical alert(s) need immediate review.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="risk-scores">Risk Scores</TabsTrigger>
          <TabsTrigger value="alerts">Active Alerts</TabsTrigger>
          <TabsTrigger value="cds-rules">CDS Rules</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="risk-scores" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risk Scores List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Current Risk Scores
                </CardTitle>
                <CardDescription>
                  AI-calculated risk predictions for various conditions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {riskScores.map((risk) => (
                    <motion.div
                      key={risk.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                        selectedRiskType === risk.riskType 
                          ? 'ring-2 ring-cb-500' 
                          : ''
                      } ${getRiskScoreColor(risk.score)}`}
                      onClick={() => setSelectedRiskType(risk.riskType)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-medium capitalize">
                            {risk.riskType.replace('_', ' ')} Risk
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {risk.confidence} confidence
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              <Clock className="h-3 w-3 inline mr-1" />
                              {new Date(risk.calculatedAt).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">
                            {(risk.score * 100).toFixed(0)}%
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Score: {risk.score.toFixed(3)}
                          </div>
                        </div>
                      </div>
                      <Progress 
                        value={risk.score * 100} 
                        className="h-2"
                      />
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Risk Score Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Risk Factor Analysis
                </CardTitle>
                <CardDescription>
                  Contributing factors for selected risk score
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedRiskType ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-4"
                  >
                    {riskScores
                      .find(r => r.riskType === selectedRiskType)
                      ?.factors.map((factor, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium capitalize">
                              {factor.factor.replace('_', ' ')}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              +{(factor.contribution * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Progress 
                              value={factor.contribution * 100} 
                              className="h-2 flex-1"
                            />
                            <span className="text-sm font-medium min-w-0">
                              {factor.value}
                            </span>
                          </div>
                        </div>
                      ))}
                  </motion.div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Target className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Select a risk score to view contributing factors</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Risk Trends Chart Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="h-5 w-5" />
                Risk Score Trends
              </CardTitle>
              <CardDescription>
                Historical risk score progression over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center border-2 border-dashed border-muted rounded-lg">
                <div className="text-center text-muted-foreground">
                  <LineChart className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Risk trend visualization would be displayed here</p>
                  <p className="text-sm">Integration with charting library required</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Active Predictive Alerts
              </CardTitle>
              <CardDescription>
                AI-generated alerts requiring clinical attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  {alerts.filter(a => a.isActive).map((alert) => (
                    <motion.div
                      key={alert.id}
                      className={`p-4 rounded-lg border ${getSeverityColor(alert.severity)}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="uppercase text-xs">
                              {alert.severity}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(alert.triggeredAt).toLocaleString()}
                            </span>
                          </div>
                          <h4 className="font-medium mb-1">{alert.title}</h4>
                          <p className="text-sm text-muted-foreground mb-3">
                            {alert.message}
                          </p>
                          {alert.metadata && (
                            <div className="text-xs space-y-1">
                              {Object.entries(alert.metadata).map(([key, value]) => (
                                <div key={key} className="flex gap-2">
                                  <span className="font-medium capitalize">
                                    {key.replace('_', ' ')}:
                                  </span>
                                  <span>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          {!alert.acknowledgedAt && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => acknowledgeAlert(alert.id)}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Acknowledge
                            </Button>
                          )}
                          {alert.acknowledgedAt && (
                            <Badge variant="secondary" className="text-xs">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Acknowledged
                            </Badge>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {alerts.filter(a => a.isActive).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No active alerts</p>
                      <p className="text-sm">All systems monitoring normally</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cds-rules" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Clinical Decision Support Rules
              </CardTitle>
              <CardDescription>
                Active CDS rules and their performance metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {cdsRules.map((rule) => (
                  <motion.div
                    key={rule.id}
                    className="p-4 rounded-lg border border-border hover:shadow-md transition-shadow"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-medium">{rule.ruleName}</h4>
                          <Badge 
                            variant={rule.isActive ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {rule.isActive ? "Active" : "Inactive"}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {rule.evidence_level}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Category: {rule.category}</span>
                          <span>Priority: {rule.priority}/10</span>
                          <span>Action: {rule.actionType}</span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onNavigate?.('cds-rule-details', rule)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Model Performance
                </CardTitle>
                <CardDescription>
                  Current AI model accuracy and reliability metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">Sepsis Detection Model</span>
                    <Badge className="bg-green-100 text-green-800">94.2% Accuracy</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">Readmission Prediction</span>
                    <Badge className="bg-green-100 text-green-800">87.5% Accuracy</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">Falls Risk Assessment</span>
                    <Badge className="bg-yellow-100 text-yellow-800">78.3% Accuracy</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  System Insights
                </CardTitle>
                <CardDescription>
                  Key patterns and recommendations from AI analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <h5 className="font-medium text-blue-900 mb-1">
                      Pattern Detection
                    </h5>
                    <p className="text-sm text-blue-700">
                      Increased sepsis risk correlates with elevated lactate levels in 89% of cases.
                    </p>
                  </div>
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <h5 className="font-medium text-green-900 mb-1">
                      Preventive Opportunity
                    </h5>
                    <p className="text-sm text-green-700">
                      Early mobilization protocols reduce falls risk by 34% in elderly patients.
                    </p>
                  </div>
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <h5 className="font-medium text-orange-900 mb-1">
                      Alert Fatigue Risk
                    </h5>
                    <p className="text-sm text-orange-700">
                      Consider adjusting thresholds for readmission alerts to reduce false positives.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};