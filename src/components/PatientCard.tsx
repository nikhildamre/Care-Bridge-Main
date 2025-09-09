import { motion } from 'motion/react';
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  AlertTriangle,
  Heart,
  Activity,
  Clock,
  Eye,
  CalendarDays,
  FileText
} from "lucide-react";
import { Patient } from '../types';
import { getStatusColor, calculateAge, formatDate } from '../utils/helpers';

interface PatientCardProps {
  patient: Patient;
  onViewDetails: (patientId: string) => void;
  onScheduleAppointment: (patientId: string) => void;
}

export function PatientCard({ patient, onViewDetails, onScheduleAppointment }: PatientCardProps) {
  const age = calculateAge(patient.date_of_birth || patient.dateOfBirth);
  const initials = `${(patient.first_name || patient.firstName)[0]}${(patient.last_name || patient.lastName)[0]}`;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'critical':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'active':
        return <Heart className="w-4 h-4 text-green-600" />;
      case 'inactive':
        return <Clock className="w-4 h-4 text-gray-600" />;
      default:
        return <Activity className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="medical-card cursor-pointer h-full" onClick={() => onViewDetails(patient.id)}>
        <CardContent className="p-4 space-y-4">
          {/* Patient Header */}
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={patient.avatar} alt={`${patient.first_name || patient.firstName} ${patient.last_name || patient.lastName}`} />
              <AvatarFallback className="bg-cb-100 text-cb-800 font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate">
                {patient.first_name || patient.firstName} {patient.last_name || patient.lastName}
              </h3>
              <p className="text-sm text-muted-foreground">
                MRN: {patient.mrn || patient.medical_record_number || patient.id.substring(0, 8)}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={getStatusColor(patient.status)}>
                  {getStatusIcon(patient.status)}
                  <span className="ml-1">{patient.status}</span>
                </Badge>
              </div>
            </div>
          </div>

          {/* Patient Info */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="w-3 h-3" />
              <span>{age} years old • {patient.gender}</span>
            </div>
            
            {patient.phone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-3 h-3" />
                <span>{patient.phone}</span>
              </div>
            )}

            {patient.email && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="w-3 h-3" />
                <span className="truncate">{patient.email}</span>
              </div>
            )}
          </div>

          {/* Medical Info */}
          <div className="space-y-2">
            {patient.conditions && patient.conditions.length > 0 && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">CONDITIONS</p>
                <div className="flex flex-wrap gap-1">
                  {patient.conditions.slice(0, 2).map((condition) => (
                    <Badge key={condition} variant="secondary" className="text-xs">
                      {condition}
                    </Badge>
                  ))}
                  {patient.conditions.length > 2 && (
                    <Badge variant="secondary" className="text-xs">
                      +{patient.conditions.length - 2} more
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {patient.allergies && patient.allergies.length > 0 && (
              <div>
                <p className="text-xs font-medium text-red-600 mb-1">ALLERGIES</p>
                <div className="flex flex-wrap gap-1">
                  {patient.allergies.slice(0, 2).map((allergy) => (
                    <Badge key={allergy} className="text-xs bg-red-50 text-red-700 border-red-200">
                      {allergy}
                    </Badge>
                  ))}
                  {patient.allergies.length > 2 && (
                    <Badge className="text-xs bg-red-50 text-red-700 border-red-200">
                      +{patient.allergies.length - 2} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Visit Info */}
          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            <div>
              <p className="font-medium">Last Visit</p>
              <p>{(patient.last_visit || patient.lastVisit) ? formatDate(patient.last_visit || patient.lastVisit) : 'N/A'}</p>
            </div>
            <div>
              <p className="font-medium">Next Appointment</p>
              <p>{(patient.next_appointment || patient.nextAppointment) ? formatDate(patient.next_appointment || patient.nextAppointment) : 'None scheduled'}</p>
            </div>
          </div>

          {/* Vitals (if available) */}
          {patient.vitals && (
            <div className="pt-2 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground mb-2">LATEST VITALS</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {patient.vitals.bloodPressure && (
                  <div>
                    <span className="text-muted-foreground">BP:</span> {patient.vitals.bloodPressure}
                  </div>
                )}
                {patient.vitals.heartRate && (
                  <div>
                    <span className="text-muted-foreground">HR:</span> {patient.vitals.heartRate} bpm
                  </div>
                )}
                {patient.vitals.temperature && (
                  <div>
                    <span className="text-muted-foreground">Temp:</span> {patient.vitals.temperature}°F
                  </div>
                )}
                {patient.vitals.weight && (
                  <div>
                    <span className="text-muted-foreground">Weight:</span> {patient.vitals.weight} lbs
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails(patient.id);
              }}
            >
              <Eye className="w-3 h-3 mr-1" />
              View
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={(e) => {
                e.stopPropagation();
                onScheduleAppointment(patient.id);
              }}
            >
              <CalendarDays className="w-3 h-3 mr-1" />
              Schedule
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}