import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  Users,
  AlertTriangle,
  Pill,
  Plus,
  FileText,
  Clock,
  Activity,
  Clipboard,
  BellRing,
  Heart
} from "lucide-react";

// Import nurse-specific components
import { MedicationAdministration } from "./nurse/MedicationAdministration";
import { PatientAlerts } from "./nurse/PatientAlerts";
import { NursingNotes } from "./nurse/NursingNotes";
import { VitalsMonitoring } from "./nurse/VitalsMonitoring";

interface NurseModuleCompleteProps {
  user: any;
  patients: any[];
  onNavigate: (view: string, patient?: any) => void;
  onBack: () => void;
  systemStatus?: any;
}

export function NurseModuleComplete({ user, patients, onNavigate, onBack, systemStatus }: NurseModuleCompleteProps) {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [dashboardStats, setDashboardStats] = useState({
    assignedPatients: 0,
    criticalAlerts: 0,
    medicationsDue: 0,
    tasksPending: 0
  });

  // Initialize dashboard stats
  useEffect(() => {
    if (systemStatus?.mode === 'demo') {
      setDashboardStats({
        assignedPatients: 6,
        criticalAlerts: 2,
        medicationsDue: 4,
        tasksPending: 3
      });
    }
  }, [systemStatus]);

  // Animation variants
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.3,
        ease: "easeOut"
      }
    })
  };

  const statsCardVariants = {
    hover: { scale: 1.02, y: -2 },
    tap: { scale: 0.98 }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div>
          <h1>Nurse Module</h1>
          <p className="text-muted-foreground">
            Comprehensive nursing care management for {user.first_name || 'Nurse'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setSelectedTab('notes')}>
            <FileText className="w-4 h-4 mr-2" />
            Quick Note
          </Button>
          <Button variant="outline" onClick={() => setSelectedTab('medications')}>
            <Pill className="w-4 h-4 mr-2" />
            Medications
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Assigned Patients",
            value: dashboardStats.assignedPatients,
            icon: Users,
            color: "blue",
            trend: "+2 today",
            onClick: () => setSelectedTab('patients')
          },
          {
            title: "Critical Alerts",
            value: dashboardStats.criticalAlerts,
            icon: AlertTriangle,
            color: "red",
            trend: `${dashboardStats.criticalAlerts > 0 ? 'Needs attention' : 'All clear'}`,
            onClick: () => setSelectedTab('alerts')
          },
          {
            title: "Medications Due",
            value: dashboardStats.medicationsDue,
            icon: Pill,
            color: "purple",
            trend: "Next: 12:00 PM",
            onClick: () => setSelectedTab('medications')
          },
          {
            title: "Tasks Pending",
            value: dashboardStats.tasksPending,
            icon: Clipboard,
            color: "green",
            trend: "2 completed today",
            onClick: () => setSelectedTab('overview')
          }
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            custom={index}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            whileHover="hover"
            whileTap="tap"
            onClick={stat.onClick}
            className="cursor-pointer"
          >
            <motion.div variants={statsCardVariants}>
              <Card className="medical-card">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                      <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.trend}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="medications">Medications</TabsTrigger>
          <TabsTrigger value="vitals">Vitals</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="patients">Patients</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-cb-600" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="h-20 flex-col gap-2"
                      onClick={() => setSelectedTab('medications')}
                    >
                      <Pill className="w-6 h-6" />
                      <span className="text-sm">Medications</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-20 flex-col gap-2"
                      onClick={() => setSelectedTab('alerts')}
                    >
                      <BellRing className="w-6 h-6" />
                      <span className="text-sm">Alerts</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-20 flex-col gap-2"
                      onClick={() => setSelectedTab('notes')}
                    >
                      <FileText className="w-6 h-6" />
                      <span className="text-sm">Add Note</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-20 flex-col gap-2"
                      onClick={() => setSelectedTab('vitals')}
                    >
                      <Heart className="w-6 h-6" />
                      <span className="text-sm">Record Vitals</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Today's Priority Items */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="medical-card">
                <CardHeader className="medical-header">
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-cb-600" />
                    Today's Priorities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Pill className="w-4 h-4 text-purple-600" />
                        <div>
                          <p className="font-medium">Lisinopril - John Smith</p>
                          <p className="text-sm text-muted-foreground">Due in 30 minutes</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="status-routine">
                        Pending
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <BellRing className="w-4 h-4 text-red-600" />
                        <div>
                          <p className="font-medium">Critical Alert - Maria Garcia</p>
                          <p className="text-sm text-red-600">BP: 180/110 mmHg</p>
                        </div>
                      </div>
                      <Badge className="status-critical">
                        Critical
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Clipboard className="w-4 h-4 text-blue-600" />
                        <div>
                          <p className="font-medium">Wound dressing - Maria Garcia</p>
                          <p className="text-sm text-muted-foreground">30 min task</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="status-urgent">
                        High Priority
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="medications">
          <MedicationAdministration user={user} systemStatus={systemStatus} />
        </TabsContent>

        <TabsContent value="vitals">
          <VitalsMonitoring user={user} systemStatus={systemStatus} />
        </TabsContent>

        <TabsContent value="alerts">
          <PatientAlerts user={user} systemStatus={systemStatus} />
        </TabsContent>

        <TabsContent value="notes">
          <NursingNotes user={user} systemStatus={systemStatus} />
        </TabsContent>

        <TabsContent value="patients" className="space-y-6">
          <div className="grid gap-4">
            <Card className="medical-card">
              <CardHeader className="medical-header">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-cb-600" />
                  My Assigned Patients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {patients.slice(0, 6).map((patient, index) => (
                    <motion.div
                      key={patient.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => onNavigate('patient-details', patient)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-cb-100 rounded-lg flex items-center justify-center">
                            <Users className="w-5 h-5 text-cb-600" />
                          </div>
                          <div>
                            <p className="font-medium">{patient.firstName} {patient.lastName}</p>
                            <p className="text-sm text-muted-foreground">
                              MRN: {patient.mrn} • Room: {patient.room || 'N/A'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {patient.conditions?.slice(0, 2).join(', ') || 'No known conditions'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline" className={
                            patient.status === 'critical' ? 'status-critical' :
                            patient.status === 'stable' ? 'status-completed' :
                            'status-routine'
                          }>
                            {patient.status || 'Stable'}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            Age: {patient.age || 'N/A'}
                          </p>
                        </div>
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