import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar as CalendarIcon, Clock, X } from 'lucide-react';
import { Calendar } from './ui/calendar';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { cn } from './ui/utils';

interface CalendarPickerProps {
  selected?: Date;
  onSelect: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  disabledDates?: (date: Date) => boolean;
  showTime?: boolean;
  className?: string;
  variant?: 'default' | 'compact' | 'inline';
  label?: string;
  required?: boolean;
}

// Helper functions for date formatting
const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const formatDateTime = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }) + ' • ' + date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

export function CalendarPicker({
  selected,
  onSelect,
  placeholder = "Select date",
  disabled = false,
  disabledDates,
  showTime = false,
  className,
  variant = 'default',
  label,
  required = false
}: CalendarPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [timeValue, setTimeValue] = useState(
    selected ? 
      `${String(selected.getHours()).padStart(2, '0')}:${String(selected.getMinutes()).padStart(2, '0')}` : 
      '09:00'
  );

  const handleDateSelect = (date: Date | undefined) => {
    if (date && showTime) {
      const [hours, minutes] = timeValue.split(':');
      const newDate = new Date(date);
      newDate.setHours(parseInt(hours), parseInt(minutes));
      onSelect(newDate);
    } else {
      onSelect(date);
    }
    
    if (!showTime) {
      setIsOpen(false);
    }
  };

  const handleTimeChange = (time: string) => {
    setTimeValue(time);
    if (selected) {
      const [hours, minutes] = time.split(':');
      const newDate = new Date(selected);
      newDate.setHours(parseInt(hours), parseInt(minutes));
      onSelect(newDate);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(undefined);
    setIsOpen(false);
  };

  const displayDate = (date: Date) => {
    if (showTime) {
      return formatDateTime(date);
    }
    return formatDate(date);
  };

  if (variant === 'inline') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn("w-fit", className)}
      >
        {label && (
          <Label className="block mb-3 text-sm font-medium">
            {label} {required && <span className="text-destructive">*</span>}
          </Label>
        )}
        <Card className="overflow-hidden">
          <CardHeader className="medical-header">
            <CardTitle className="text-base">Select Date</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Calendar
              mode="single"
              selected={selected}
              onSelect={handleDateSelect}
              disabled={disabledDates}
            />
            {showTime && (
              <div className="p-4 border-t border-border bg-muted/30">
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <Label className="text-sm font-medium">Time:</Label>
                  <input
                    type="time"
                    value={timeValue}
                    onChange={(e) => handleTimeChange(e.target.value)}
                    className="px-3 py-1.5 text-sm border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("w-full max-w-sm", className)}
    >
      {label && (
        <Label className="block mb-2 text-sm font-medium">
          {label} {required && <span className="text-destructive">*</span>}
        </Label>
      )}
      
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal",
              !selected && "text-muted-foreground",
              variant === 'compact' && "h-9 text-sm",
              disabled && "opacity-50 cursor-not-allowed"
            )}
            disabled={disabled}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {selected ? (
              <div className="flex items-center justify-between w-full">
                <span>{displayDate(selected)}</span>
                {!disabled && (
                  <X 
                    className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors ml-2" 
                    onClick={handleClear}
                  />
                )}
              </div>
            ) : (
              <span>{placeholder}</span>
            )}
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-auto p-0" align="start">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            <Calendar
              mode="single"
              selected={selected}
              onSelect={handleDateSelect}
              disabled={disabledDates}
              initialFocus
            />
            
            {showTime && (
              <div className="p-4 border-t border-border bg-muted/30">
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <Label className="text-sm font-medium">Time:</Label>
                  <input
                    type="time"
                    value={timeValue}
                    onChange={(e) => handleTimeChange(e.target.value)}
                    className="px-3 py-1.5 text-sm border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                
                <div className="flex justify-end gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setIsOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => setIsOpen(false)}
                    disabled={!selected}
                  >
                    Confirm
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </PopoverContent>
      </Popover>
    </motion.div>
  );
}

// Preset configurations for common use cases
export const AppointmentDatePicker = (props: Omit<CalendarPickerProps, 'showTime' | 'disabledDates'>) => (
  <CalendarPicker
    {...props}
    showTime={true}
    disabledDates={(date) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      // Disable past dates and weekends for appointments
      return date < today || date.getDay() === 0 || date.getDay() === 6;
    }}
    placeholder="Select appointment date & time"
  />
);

export const BirthDatePicker = (props: Omit<CalendarPickerProps, 'disabledDates'>) => (
  <CalendarPicker
    {...props}
    disabledDates={(date) => {
      // Disable future dates for birth dates
      return date > new Date();
    }}
    placeholder="Select birth date"
  />
);

export const MedicalEventDatePicker = (props: CalendarPickerProps) => (
  <CalendarPicker
    {...props}
    showTime={true}
    placeholder="Select event date & time"
  />
);