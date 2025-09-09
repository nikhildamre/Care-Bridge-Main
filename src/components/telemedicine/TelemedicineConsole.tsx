import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Progress } from '../ui/progress';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Monitor,
  MonitorOff,
  Phone,
  PhoneOff,
  Users,
  MessageSquare,
  FileText,
  Clock,
  Wifi,
  WifiOff,
  Settings,
  Download,
  Upload,
  Heart,
  Activity,
  Camera,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';

interface TelemedicineSession {
  id: string;
  sessionId: string;
  patientId: string;
  providerId: string;
  patient: {
    firstName: string;
    lastName: string;
    avatar?: string;
    mrn: string;
  };
  provider: {
    firstName: string;
    lastName: string;
    avatar?: string;
    title: string;
  };
  scheduledStart: string;
  actualStart?: string;
  status: 'scheduled' | 'waiting' | 'in_progress' | 'completed' | 'cancelled';
  duration?: number;
  callQuality?: 'excellent' | 'good' | 'fair' | 'poor';
  technicalIssues?: string[];
}

interface CallState {
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  isScreenSharing: boolean;
  isMuted: boolean;
  connectionQuality: 'excellent' | 'good' | 'fair' | 'poor';
  bandwidth: { upload: number; download: number };
}

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'patient' | 'provider';
  message: string;
  timestamp: string;
  type: 'text' | 'file' | 'prescription' | 'system';
}

interface TelemedicineConsoleProps {
  sessionId: string;
  userRole: 'patient' | 'provider';
  userId: string;
  onEndSession?: (duration: number, callQuality: string, notes?: any) => void;
  onNavigate?: (view: string, data?: any) => void;
}

export const TelemedicineConsole: React.FC<TelemedicineConsoleProps> = ({
  sessionId,
  userRole,
  userId,
  onEndSession,
  onNavigate
}) => {
  const [session, setSession] = useState<TelemedicineSession | null>(null);
  const [callState, setCallState] = useState<CallState>({
    isVideoEnabled: true,
    isAudioEnabled: true,
    isScreenSharing: false,
    isMuted: false,
    connectionQuality: 'good',
    bandwidth: { upload: 1200, download: 2400 }
  });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeTab, setActiveTab] = useState('video');
  const [sessionDuration, setSessionDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sessionNotes, setSessionNotes] = useState({
    chiefComplaint: '',
    assessment: '',
    plan: '',
    followUpRequired: false,
    prescriptions: []
  });

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const sessionStartTime = useRef<Date | null>(null);

  useEffect(() => {
    loadSession();
    startSessionTimer();
    initializeWebRTC();
    
    return () => {
      cleanupWebRTC();
    };
  }, [sessionId]);

  const loadSession = async () => {
    try {
      // Simulated session data
      setSession({
        id: sessionId,
        sessionId: `tm_${sessionId}`,
        patientId: 'patient-1',
        providerId: 'provider-1',
        patient: {
          firstName: 'Sarah',
          lastName: 'Johnson',
          mrn: 'MRN-12345',
          avatar: '/api/placeholder/32/32'
        },
        provider: {
          firstName: 'Dr. Michael',
          lastName: 'Chen',
          title: 'Cardiologist',
          avatar: '/api/placeholder/32/32'
        },
        scheduledStart: new Date().toISOString(),
        actualStart: new Date().toISOString(),
        status: 'in_progress'
      });

      // Load chat history
      setChatMessages([
        {
          id: '1',
          senderId: 'system',
          senderName: 'System',
          senderRole: 'provider',
          message: 'Telemedicine session started',
          timestamp: new Date().toISOString(),
          type: 'system'
        }
      ]);

      sessionStartTime.current = new Date();
    } catch (error) {
      console.error('Error loading session:', error);
    }
  };

  const startSessionTimer = () => {
    const interval = setInterval(() => {
      if (sessionStartTime.current) {
        const elapsed = Math.floor((Date.now() - sessionStartTime.current.getTime()) / 1000);
        setSessionDuration(elapsed);
      }
    }, 1000);

    return () => clearInterval(interval);
  };

  const initializeWebRTC = async () => {
    try {
      // Initialize local video stream
      const localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream;
      }

      // In a real implementation, you would:
      // 1. Create RTCPeerConnection
      // 2. Add local stream to connection
      // 3. Exchange SDP offers/answers
      // 4. Handle ICE candidates
      // 5. Set up remote stream handling

      console.log('WebRTC initialized');
    } catch (error) {
      console.error('Error initializing WebRTC:', error);
    }
  };

  const cleanupWebRTC = () => {
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const toggleVideo = () => {
    setCallState(prev => ({
      ...prev,
      isVideoEnabled: !prev.isVideoEnabled
    }));

    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !callState.isVideoEnabled;
      }
    }
  };

  const toggleAudio = () => {
    setCallState(prev => ({
      ...prev,
      isAudioEnabled: !prev.isAudioEnabled
    }));

    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !callState.isAudioEnabled;
      }
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!callState.isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        
        // Replace video track with screen share
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }

        setCallState(prev => ({ ...prev, isScreenSharing: true }));
      } else {
        // Switch back to camera
        const cameraStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = cameraStream;
        }

        setCallState(prev => ({ ...prev, isScreenSharing: false }));
      }
    } catch (error) {
      console.error('Error toggling screen share:', error);
    }
  };

  const sendChatMessage = () => {
    if (!newMessage.trim()) return;

    const message: ChatMessage = {
      id: Date.now().toString(),
      senderId: userId,
      senderName: userRole === 'patient' ? session?.patient.firstName + ' ' + session?.patient.lastName : session?.provider.firstName + ' ' + session?.provider.lastName,
      senderRole: userRole,
      message: newMessage,
      timestamp: new Date().toISOString(),
      type: 'text'
    };

    setChatMessages(prev => [...prev, message]);
    setNewMessage('');
  };

  const endSession = async () => {
    if (!session) return;

    const duration = Math.floor((Date.now() - (sessionStartTime.current?.getTime() || Date.now())) / 60000);
    
    cleanupWebRTC();
    
    onEndSession?.(duration, callState.connectionQuality, sessionNotes);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getConnectionQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'fair': return 'text-yellow-600';
      case 'poor': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (!session) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Video className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p>Loading telemedicine session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-screen flex flex-col bg-gray-900 text-white ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Video className="h-5 w-5 text-cb-400" />
            <span className="font-medium">Telemedicine Session</span>
          </div>
          <Separator orientation="vertical" className="h-6" />
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={userRole === 'patient' ? session.provider.avatar : session.patient.avatar} />
              <AvatarFallback>
                {userRole === 'patient' 
                  ? session.provider.firstName[0] + session.provider.lastName[0]
                  : session.patient.firstName[0] + session.patient.lastName[0]
                }
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">
                {userRole === 'patient' 
                  ? `${session.provider.firstName} ${session.provider.lastName}`
                  : `${session.patient.firstName} ${session.patient.lastName}`
                }
              </p>
              <p className="text-xs text-gray-400">
                {userRole === 'patient' ? session.provider.title : `MRN: ${session.patient.mrn}`}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Connection Quality */}
          <div className="flex items-center gap-2">
            <div className={`flex items-center gap-1 ${getConnectionQualityColor(callState.connectionQuality)}`}>
              <Wifi className="h-4 w-4" />
              <span className="text-xs capitalize">{callState.connectionQuality}</span>
            </div>
            <Badge variant="outline" className="text-xs">
              ↑{callState.bandwidth.upload} ↓{callState.bandwidth.download} kbps
            </Badge>
          </div>

          {/* Session Timer */}
          <div className="flex items-center gap-2 bg-gray-700 px-3 py-1 rounded-lg">
            <Clock className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-mono">{formatDuration(sessionDuration)}</span>
          </div>

          {/* Fullscreen Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="text-gray-300 hover:text-white"
          >
            {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Video Area */}
        <div className="flex-1 relative bg-black">
          {/* Remote Video */}
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
            poster="/api/placeholder/800/600"
          />

          {/* Local Video (Picture-in-Picture) */}
          <div className="absolute top-4 right-4 w-48 h-32 bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-600">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {!callState.isVideoEnabled && (
              <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                <VideoOff className="h-8 w-8 text-gray-400" />
              </div>
            )}
          </div>

          {/* Video Controls */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
            <div className="flex items-center gap-3 bg-gray-800/90 backdrop-blur-sm rounded-full px-6 py-3">
              <Button
                variant={callState.isVideoEnabled ? "default" : "destructive"}
                size="sm"
                onClick={toggleVideo}
                className="rounded-full w-12 h-12"
              >
                {callState.isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
              </Button>

              <Button
                variant={callState.isAudioEnabled ? "default" : "destructive"}
                size="sm"
                onClick={toggleAudio}
                className="rounded-full w-12 h-12"
              >
                {callState.isAudioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </Button>

              {userRole === 'provider' && (
                <Button
                  variant={callState.isScreenSharing ? "default" : "secondary"}
                  size="sm"
                  onClick={toggleScreenShare}
                  className="rounded-full w-12 h-12"
                >
                  {callState.isScreenSharing ? <MonitorOff className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
                </Button>
              )}

              <Button
                variant="destructive"
                size="sm"
                onClick={endSession}
                className="rounded-full w-12 h-12"
              >
                <PhoneOff className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Connection Status Overlay */}
          {callState.connectionQuality === 'poor' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-600 text-white px-6 py-3 rounded-lg flex items-center gap-2"
            >
              <WifiOff className="h-5 w-5" />
              <span>Poor connection quality</span>
            </motion.div>
          )}
        </div>

        {/* Side Panel */}
        <div className="w-96 bg-white text-gray-900 border-l border-gray-200">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-3 rounded-none border-b">
              <TabsTrigger value="chat" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Chat
              </TabsTrigger>
              <TabsTrigger value="notes" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Notes
              </TabsTrigger>
              <TabsTrigger value="vitals" className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Vitals
              </TabsTrigger>
            </TabsList>

            <TabsContent value="chat" className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {chatMessages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${message.senderId === userId ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] p-3 rounded-lg ${
                        message.senderId === userId
                          ? 'bg-cb-600 text-white'
                          : message.type === 'system'
                          ? 'bg-gray-100 text-gray-600 text-center text-sm'
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        {message.type !== 'system' && (
                          <p className="text-xs font-medium mb-1">{message.senderName}</p>
                        )}
                        <p className="text-sm">{message.message}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
              
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 min-h-0 h-20 resize-none"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendChatMessage();
                      }
                    }}
                  />
                  <Button onClick={sendChatMessage} disabled={!newMessage.trim()}>
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="flex-1 p-4">
              {userRole === 'provider' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Chief Complaint</label>
                    <Textarea
                      value={sessionNotes.chiefComplaint}
                      onChange={(e) => setSessionNotes(prev => ({ ...prev, chiefComplaint: e.target.value }))}
                      placeholder="Patient's main concern..."
                      className="h-20"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Assessment</label>
                    <Textarea
                      value={sessionNotes.assessment}
                      onChange={(e) => setSessionNotes(prev => ({ ...prev, assessment: e.target.value }))}
                      placeholder="Clinical assessment..."
                      className="h-24"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Plan</label>
                    <Textarea
                      value={sessionNotes.plan}
                      onChange={(e) => setSessionNotes(prev => ({ ...prev, plan: e.target.value }))}
                      placeholder="Treatment plan..."
                      className="h-24"
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="followUp"
                      checked={sessionNotes.followUpRequired}
                      onChange={(e) => setSessionNotes(prev => ({ ...prev, followUpRequired: e.target.checked }))}
                      className="rounded"
                    />
                    <label htmlFor="followUp" className="text-sm">Follow-up required</label>
                  </div>
                </div>
              )}
              
              {userRole === 'patient' && (
                <div className="text-center text-muted-foreground py-8">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Session notes will be available after the visit</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="vitals" className="flex-1 p-4">
              <div className="space-y-4">
                <div className="text-center text-muted-foreground py-8">
                  <Heart className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Remote vital signs monitoring</p>
                  <p className="text-sm">Connect wearable devices or manual entry</p>
                </div>
                
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => onNavigate?.('vitals-entry')}
                >
                  <Activity className="h-4 w-4 mr-2" />
                  Record Vitals
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};