import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CalendarIcon, Clock, User, Stethoscope, Calendar as CalendarLucide } from 'lucide-react';
import { 
  CalendarPicker, 
  AppointmentDatePicker, 
  BirthDatePicker, 
  MedicalEventDatePicker 
} from './CalendarPicker';
import { Calendar } from './ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { cn } from './ui/utils';

// Helper functions for date formatting
const formatDate = (date: Date | undefined): string => {
  if (!date) return 'No date selected';
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

const formatSimpleDate = (date: Date | undefined): string => {
  if (!date) return 'No date selected';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const getWeekNumber = (date: Date): number => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};

const getDayOfYear = (date: Date): number => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

const getQuarter = (date: Date): number => {
  return Math.floor((date.getMonth() + 3) / 3);
};

export function CalendarDemo() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [appointmentDate, setAppointmentDate] = useState<Date | undefined>();
  const [birthDate, setBirthDate] = useState<Date | undefined>();
  const [eventDate, setEventDate] = useState<Date | undefined>();
  const [inlineDate, setInlineDate] = useState<Date | undefined>();
  const [basicCalendarDate, setBasicCalendarDate] = useState<Date | undefined>();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-4"
          >
            <div className="flex items-center justify-center gap-3">
              <div className="p-3 rounded-full bg-primary/10">
                <CalendarIcon className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-3xl font-bold">CareBridge Calendar System</h1>
            </div>
            <p className="text-muted-foreground max-w-3xl mx-auto">
              Enhanced calendar components designed for medical workflows with proper accessibility, 
              responsive design, and CareBridge color palette integration. Test all calendar variants below.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-12">
        {/* Basic Calendar */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-2">Basic Calendar Component</h2>
            <p className="text-muted-foreground">
              The foundational calendar component used throughout the system
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarLucide className="w-5 h-5 text-primary" />
                  Interactive Calendar
                </CardTitle>
                <CardDescription>
                  Click on dates to select them. The calendar follows CareBridge design system.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={basicCalendarDate}
                  onSelect={setBasicCalendarDate}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Selection Details</CardTitle>
                <CardDescription>
                  Information about the selected date
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <Label className="text-sm font-medium text-muted-foreground">Selected Date</Label>
                  <p className="text-lg font-semibold mt-1">
                    {formatSimpleDate(basicCalendarDate)}
                  </p>
                </div>
                
                {basicCalendarDate && (
                  <div className="space-y-3">
                    <Badge variant="secondary" className="w-full justify-center py-2">
                      {basicCalendarDate.toLocaleDateString('en-US', { weekday: 'long' })} • Week {getWeekNumber(basicCalendarDate)}
                    </Badge>
                    
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="p-2 bg-muted/30 rounded">
                        <span className="text-muted-foreground">Day of Year:</span>
                        <div className="font-medium">{getDayOfYear(basicCalendarDate)}</div>
                      </div>
                      <div className="p-2 bg-muted/30 rounded">
                        <span className="text-muted-foreground">Quarter:</span>
                        <div className="font-medium">Q{getQuarter(basicCalendarDate)}</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </motion.section>

        <Separator />

        {/* Calendar Pickers */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-2">Calendar Picker Variants</h2>
            <p className="text-muted-foreground">
              Different picker styles for various use cases in medical applications
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Standard Calendar Picker */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-primary" />
                  Standard Date Picker
                </CardTitle>
                <CardDescription>
                  Basic date selection with popover interface
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <CalendarPicker
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  label="Select Date"
                  placeholder="Choose a date..."
                />
                <div className="p-3 bg-muted/50 rounded-md">
                  <Label className="text-xs text-muted-foreground">Selected:</Label>
                  <p className="text-sm font-medium">{formatSimpleDate(selectedDate)}</p>
                </div>
              </CardContent>
            </Card>

            {/* Appointment Scheduler */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-primary" />
                  Appointment Scheduler
                </CardTitle>
                <CardDescription>
                  Date and time picker for medical appointments (excludes weekends)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <AppointmentDatePicker
                  selected={appointmentDate}
                  onSelect={setAppointmentDate}
                  label="Appointment Date & Time"
                  required
                />
                <div className="p-3 bg-muted/50 rounded-md">
                  <Label className="text-xs text-muted-foreground">Appointment:</Label>
                  <p className="text-sm font-medium">{formatDate(appointmentDate)}</p>
                </div>
              </CardContent>
            </Card>

            {/* Birth Date Picker */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" />
                  Birth Date Picker
                </CardTitle>
                <CardDescription>
                  Date picker for patient birth dates (excludes future dates)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <BirthDatePicker
                  selected={birthDate}
                  onSelect={setBirthDate}
                  label="Date of Birth"
                  required
                />
                <div className="p-3 bg-muted/50 rounded-md">
                  <Label className="text-xs text-muted-foreground">Birth Date:</Label>
                  <p className="text-sm font-medium">{formatSimpleDate(birthDate)}</p>
                  {birthDate && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Age: {Math.floor((new Date().getTime() - birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000))} years
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Medical Event Date Picker */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Medical Event Scheduler
                </CardTitle>
                <CardDescription>
                  Full date and time picker for medical events and procedures
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <MedicalEventDatePicker
                  selected={eventDate}
                  onSelect={setEventDate}
                  label="Event Date & Time"
                />
                <div className="p-3 bg-muted/50 rounded-md">
                  <Label className="text-xs text-muted-foreground">Event:</Label>
                  <p className="text-sm font-medium">{formatDate(eventDate)}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.section>

        <Separator />

        {/* Inline Calendar Display */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-2">Inline Calendar Display</h2>
            <p className="text-muted-foreground">
              Full calendar component for dashboard widgets and detailed scheduling
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2">
              <CalendarPicker
                selected={inlineDate}
                onSelect={setInlineDate}
                variant="inline"
                label="Schedule Selection"
                showTime
                className="w-full"
              />
            </div>
            
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Selected Schedule</CardTitle>
                  <CardDescription>Details for the selected date and time</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <Label className="text-sm font-medium text-muted-foreground">Date & Time</Label>
                    <p className="text-base font-semibold mt-1">
                      {formatDate(inlineDate)}
                    </p>
                  </div>
                  
                  {inlineDate && (
                    <div className="space-y-3">
                      <Badge variant="secondary" className="w-full justify-center py-2">
                        Available for Appointments
                      </Badge>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="w-full">
                          Block Time
                        </Button>
                        <Button size="sm" className="w-full">
                          Book Appointment
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Features</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="text-sm space-y-2 text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                      CareBridge color palette integration
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                      Responsive design for all devices
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                      Accessibility compliant (WCAG AA)
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                      Smooth animations and transitions
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                      Medical workflow optimized
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                      Time zone aware
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.section>

        <Separator />

        {/* Usage Examples */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-2">Integration Examples</h2>
            <p className="text-muted-foreground">
              Common use cases within the CareBridge EPR system
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold mb-2">Patient Registration</h4>
                <p className="text-sm text-muted-foreground">
                  Birth date selection with future date restrictions for accurate patient demographics
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Stethoscope className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold mb-2">Appointment Booking</h4>
                <p className="text-sm text-muted-foreground">
                  Date and time picker with business hours validation and conflict detection
                </p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold mb-2">Medical Records</h4>
                <p className="text-sm text-muted-foreground">
                  Event logging with precise timestamps for accurate medical documentation
                </p>
              </CardContent>
            </Card>
          </div>
        </motion.section>

        {/* Test Actions */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Test Actions</CardTitle>
              <CardDescription>
                Quick actions to test calendar functionality
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    const today = new Date();
                    setSelectedDate(today);
                    setBasicCalendarDate(today);
                  }}
                >
                  Set to Today
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    tomorrow.setHours(14, 30);
                    setAppointmentDate(tomorrow);
                  }}
                >
                  Schedule Tomorrow 2:30 PM
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    const birthYear = new Date();
                    birthYear.setFullYear(birthYear.getFullYear() - 30);
                    setBirthDate(birthYear);
                  }}
                >
                  Set Sample Birth Date
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSelectedDate(undefined);
                    setAppointmentDate(undefined);
                    setBirthDate(undefined);
                    setEventDate(undefined);
                    setInlineDate(undefined);
                    setBasicCalendarDate(undefined);
                  }}
                >
                  Clear All Dates
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.section>
      </div>
    </div>
  );
}