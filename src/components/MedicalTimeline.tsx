import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { 
  Clock,
  User,
  FileText,
  Pill,
  TestTube,
  Stethoscope,
  Image,
  Calendar,
  Pin,
  ChevronRight
} from "lucide-react";

interface TimelineEvent {
  id: string;
  type: 'encounter' | 'prescription' | 'lab' | 'imaging' | 'vital' | 'note';
  title: string;
  description?: string;
  date: string;
  time: string;
  provider?: {
    name: string;
    role: string;
    avatar?: string;
  };
  status: 'completed' | 'pending' | 'cancelled' | 'critical';
  priority?: 'high' | 'medium' | 'low';
  isPinned?: boolean;
  details?: any;
}

interface MedicalTimelineProps {
  events: TimelineEvent[];
  onEventClick?: (event: TimelineEvent) => void;
  onTogglePin?: (eventId: string) => void;
  showProvider?: boolean;
  compact?: boolean;
}

export function MedicalTimeline({ 
  events, 
  onEventClick, 
  onTogglePin, 
  showProvider = true,
  compact = false 
}: MedicalTimelineProps) {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'encounter': return <Stethoscope className="w-4 h-4" />;
      case 'prescription': return <Pill className="w-4 h-4" />;
      case 'lab': return <TestTube className="w-4 h-4" />;
      case 'imaging': return <Image className="w-4 h-4" />;
      case 'vital': return <FileText className="w-4 h-4" />;
      case 'note': return <FileText className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'encounter': return 'bg-cb-100 text-cb-700 border-cb-200';
      case 'prescription': return 'bg-green-100 text-green-700 border-green-200';
      case 'lab': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'imaging': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'vital': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'note': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'status-critical';
      case 'pending': return 'status-urgent';
      case 'cancelled': return 'bg-gray-50 text-gray-600 border-gray-200';
      default: return 'status-completed';
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-orange-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-300';
    }
  };

  const groupEventsByDate = (events: TimelineEvent[]) => {
    const grouped = events.reduce((acc, event) => {
      const date = event.date;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(event);
      return acc;
    }, {} as Record<string, TimelineEvent[]>);

    // Sort dates descending (most recent first)
    return Object.entries(grouped).sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime());
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const pinnedEvents = events.filter(event => event.isPinned);
  const groupedEvents = groupEventsByDate(events);

  return (
    <div className="space-y-6">
      {pinnedEvents.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Pin className="w-4 h-4" />
            <span>Pinned Items</span>
          </div>
          <div className="space-y-2">
            {pinnedEvents.map((event) => (
              <Card 
                key={`pinned-${event.id}`} 
                className={`medical-card border-l-4 ${getPriorityColor(event.priority)} bg-amber-50/50 dark:bg-amber-900/10`}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getEventColor(event.type)}`}>
                      {getEventIcon(event.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm truncate">{event.title}</h4>
                        <Badge variant="outline" className={getStatusColor(event.status)}>
                          {event.status}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onTogglePin?.(event.id)}
                          className="ml-auto p-1 h-auto"
                        >
                          <Pin className="w-3 h-3 fill-current" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{formatDate(event.date)} at {event.time}</span>
                        {showProvider && event.provider && (
                          <span>{event.provider.name}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {groupedEvents.map(([date, dateEvents]) => (
          <div key={date} className="space-y-3">
            <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border pb-2 z-10">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <h3 className="font-medium">{formatDate(date)}</h3>
                <div className="flex-1 h-px bg-border ml-4" />
                <span className="text-xs text-muted-foreground">{dateEvents.length} events</span>
              </div>
            </div>

            <div className="space-y-2 pl-6 border-l-2 border-muted">
              {dateEvents.map((event) => (
                <div key={event.id} className="relative">
                  <div className="absolute -left-2 top-3 w-3 h-3 rounded-full bg-background border-2 border-cb-500" />
                  
                  <Card 
                    className={`medical-card border-l-4 ${getPriorityColor(event.priority)} hover:shadow-md transition-all cursor-pointer`}
                    onClick={() => onEventClick?.(event)}
                  >
                    <CardContent className={compact ? "p-3" : "p-4"}>
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getEventColor(event.type)}`}>
                          {getEventIcon(event.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium truncate">{event.title}</h4>
                            <Badge variant="outline" className={getStatusColor(event.status)}>
                              {event.status}
                            </Badge>
                            {event.priority === 'high' && (
                              <Badge variant="destructive" className="text-xs">
                                High Priority
                              </Badge>
                            )}
                          </div>

                          {event.description && !compact && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {event.description}
                            </p>
                          )}

                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{event.time}</span>
                            </div>
                            {showProvider && event.provider && (
                              <div className="flex items-center gap-2">
                                <Avatar className="w-4 h-4">
                                  <AvatarImage src={event.provider.avatar} alt={event.provider.name} />
                                  <AvatarFallback className="text-xs">
                                    {event.provider.name.split(' ').map(n => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <span>{event.provider.name}</span>
                                <span className="text-muted-foreground/70">({event.provider.role})</span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {onTogglePin && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                onTogglePin(event.id);
                              }}
                              className="p-1 h-auto"
                            >
                              <Pin className={`w-3 h-3 ${event.isPinned ? 'fill-current' : ''}`} />
                            </Button>
                          )}
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {events.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <Clock className="w-12 h-12 mx-auto mb-2 text-muted-foreground/50" />
          <p>No medical history available</p>
        </div>
      )}
    </div>
  );
}