import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { PatientCard } from "./PatientCard";
import { Users, Plus, Search, Filter, Download, Upload, UserCheck, Calendar, FileText } from "lucide-react";
import { DashboardProps } from '../types';
import { cardVariants } from '../utils/animations';
import { searchPatients, getStatusColor } from '../utils/helpers';

export function PatientManagement({ user, patients, selectedPatient, onNavigate, onBack, onPatientSelect }: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  const filteredPatients = searchPatients(patients, searchQuery).filter(patient => {
    if (statusFilter === 'all') return true;
    return patient.status === statusFilter;
  });

  const sortedPatients = [...filteredPatients].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`);
      case 'mrn':
        return (a.mrn || a.medical_record_number || '').localeCompare(b.mrn || b.medical_record_number || '');
      case 'lastVisit':
        return new Date(b.last_visit || b.lastVisit || 0).getTime() - new Date(a.last_visit || a.lastVisit || 0).getTime();
      default:
        return 0;
    }
  });

  const stats = [
    { title: "Total Patients", value: patients.length, color: "blue" },
    { title: "Active Patients", value: patients.filter(p => p.status === 'active').length, color: "green" },
    { title: "Critical Patients", value: patients.filter(p => p.status === 'critical').length, color: "red" },
    { title: "Recent Visits", value: patients.filter(p => p.lastVisit && new Date(p.lastVisit) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length, color: "purple" }
  ];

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
          <h1>Patient Management</h1>
          <p className="text-muted-foreground">Comprehensive patient records and care coordination</p>
        </div>
        <div className="flex gap-2">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button><Plus className="w-4 h-4 mr-2" />Add Patient</Button>
          </motion.div>
          <Button variant="outline"><Upload className="w-4 h-4 mr-2" />Import</Button>
          <Button variant="outline"><Download className="w-4 h-4 mr-2" />Export</Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                    <Users className={`w-5 h-5 text-${stat.color}-600`} />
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

      {/* Filters and Search */}
      <Card className="medical-card">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search patients by name, MRN, phone, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Patients</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="discharged">Discharged</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="mrn">MRN</SelectItem>
                <SelectItem value="lastVisit">Last Visit</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Patient List */}
      <AnimatePresence>
        {sortedPatients.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {sortedPatients.map((patient, index) => (
              <motion.div
                key={patient.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <PatientCard
                  patient={patient}
                  onViewDetails={(patientId) => {
                    const patient = patients.find(p => p.id === patientId);
                    if (patient) {
                      onPatientSelect?.(patient);
                      onNavigate('patient-details', patient);
                    }
                  }}
                  onScheduleAppointment={() => onNavigate('calendar')}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12"
          >
            <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Patients Found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery ? 'Try adjusting your search criteria.' : 'No patients match the selected filters.'}
            </p>
            <Button onClick={() => setSearchQuery('')}>
              Clear Search
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      <Card className="medical-card">
        <CardHeader className="medical-header">
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button variant="outline" className="h-20 flex-col gap-2">
            <UserCheck className="w-6 h-6" />
            <span className="text-sm">Bulk Check-in</span>
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2">
            <Calendar className="w-6 h-6" />
            <span className="text-sm">Schedule Appointments</span>
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2">
            <FileText className="w-6 h-6" />
            <span className="text-sm">Generate Reports</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}