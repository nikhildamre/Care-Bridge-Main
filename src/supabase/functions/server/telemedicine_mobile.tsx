// CareBridge Telemedicine & Mobile API Endpoints
// Mobile app integration, telemedicine, and accessibility features

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

export const telemedicineMobileHandlers = {
  // Mobile Device Management
  async registerMobileDevice(req: Request): Promise<Response> {
    try {
      const { 
        userId, 
        deviceId, 
        deviceName, 
        platform, 
        platformVersion, 
        appVersion, 
        pushToken,
        biometricEnabled,
        deviceInfo 
      } = await req.json();

      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Check if device already exists
      const { data: existingDevice } = await supabase
        .from('mobile_devices')
        .select('id')
        .eq('device_id', deviceId)
        .single();

      let device;
      if (existingDevice) {
        // Update existing device
        const { data, error } = await supabase
          .from('mobile_devices')
          .update({
            user_id: userId,
            device_name: deviceName,
            platform,
            platform_version: platformVersion,
            app_version: appVersion,
            push_token: pushToken,
            biometric_enabled: biometricEnabled,
            device_info: deviceInfo,
            last_active: new Date().toISOString(),
            is_active: true
          })
          .eq('device_id', deviceId)
          .select()
          .single();

        if (error) throw error;
        device = data;
      } else {
        // Register new device
        const { data, error } = await supabase
          .from('mobile_devices')
          .insert({
            user_id: userId,
            device_id: deviceId,
            device_name: deviceName,
            platform,
            platform_version: platformVersion,
            app_version: appVersion,
            push_token: pushToken,
            biometric_enabled: biometricEnabled,
            device_info: deviceInfo,
            last_active: new Date().toISOString()
          })
          .select()
          .single();

        if (error) throw error;
        device = data;
      }

      return new Response(JSON.stringify({
        success: true,
        device,
        message: 'Device registered successfully'
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // Offline Data Sync
  async syncOfflineData(req: Request): Promise<Response> {
    try {
      const { deviceId, syncItems, lastSyncTimestamp } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      const syncResults = {
        successful: [],
        failed: [],
        conflicts: []
      };

      // Process each sync item
      for (const item of syncItems) {
        try {
          // Add to sync queue
          const { data: queueItem, error: queueError } = await supabase
            .from('sync_queue')
            .insert({
              device_id: deviceId,
              user_id: item.userId,
              table_name: item.tableName,
              record_id: item.recordId,
              operation: item.operation,
              data_payload: item.data,
              client_timestamp: item.timestamp,
              status: 'pending'
            })
            .select()
            .single();

          if (queueError) throw queueError;

          // Process sync item immediately
          const result = await processSyncItem(item, supabase);
          
          if (result.success) {
            syncResults.successful.push({
              ...item,
              queueId: queueItem.id,
              serverTimestamp: new Date().toISOString()
            });

            // Update queue status
            await supabase
              .from('sync_queue')
              .update({ status: 'completed' })
              .eq('id', queueItem.id);
          } else if (result.conflict) {
            syncResults.conflicts.push({
              ...item,
              queueId: queueItem.id,
              conflictData: result.conflictData
            });

            // Update queue with conflict info
            await supabase
              .from('sync_queue')
              .update({ 
                status: 'conflict',
                conflict_resolution: result.conflictData
              })
              .eq('id', queueItem.id);
          } else {
            syncResults.failed.push({
              ...item,
              queueId: queueItem.id,
              error: result.error
            });

            // Update queue status
            await supabase
              .from('sync_queue')
              .update({ 
                status: 'failed',
                error_message: result.error
              })
              .eq('id', queueItem.id);
          }
        } catch (itemError) {
          syncResults.failed.push({
            ...item,
            error: itemError.message
          });
        }
      }

      // Get any server-side changes since last sync
      const serverChanges = await getServerChanges(deviceId, lastSyncTimestamp, supabase);

      return new Response(JSON.stringify({
        success: true,
        syncResults,
        serverChanges,
        syncTimestamp: new Date().toISOString(),
        summary: {
          processed: syncItems.length,
          successful: syncResults.successful.length,
          failed: syncResults.failed.length,
          conflicts: syncResults.conflicts.length
        }
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // Telemedicine Session Management
  async createTelemedicineSession(req: Request): Promise<Response> {
    try {
      const { appointmentId, platform = 'webrtc' } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Get appointment details
      const { data: appointment, error: appointmentError } = await supabase
        .from('appointments')
        .select(`
          *,
          patient:patients(id, first_name, last_name, email),
          provider:user_profiles(id, first_name, last_name, email)
        `)
        .eq('id', appointmentId)
        .single();

      if (appointmentError) throw appointmentError;

      // Generate session ID and URLs
      const sessionId = `tm_${Date.now()}_${appointmentId}`;
      const baseUrl = 'https://telehealth.carebridge.com';
      
      // Create telemedicine session
      const { data: session, error: sessionError } = await supabase
        .from('telemedicine_sessions')
        .insert({
          session_id: sessionId,
          appointment_id: appointmentId,
          patient_id: appointment.patient_id,
          provider_id: appointment.provider_id,
          scheduled_start: new Date(appointment.appointment_date + ' ' + appointment.start_time).toISOString(),
          video_platform: platform,
          platform_meeting_id: sessionId,
          join_url_patient: `${baseUrl}/join/${sessionId}?role=patient&token=${generateJoinToken('patient', appointment.patient.id)}`,
          join_url_provider: `${baseUrl}/join/${sessionId}?role=provider&token=${generateJoinToken('provider', appointment.provider.id)}`,
          status: 'scheduled'
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      // Send notifications to patient and provider
      await Promise.all([
        sendTelemedicineNotification(appointment.patient.id, 'patient', session, supabase),
        sendTelemedicineNotification(appointment.provider.id, 'provider', session, supabase)
      ]);

      return new Response(JSON.stringify({
        success: true,
        session,
        joinUrls: {
          patient: session.join_url_patient,
          provider: session.join_url_provider
        }
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  async joinTelemedicineSession(req: Request): Promise<Response> {
    try {
      const { sessionId, userId, role } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Get session details
      const { data: session, error: sessionError } = await supabase
        .from('telemedicine_sessions')
        .select(`
          *,
          patient:patients(first_name, last_name),
          provider:user_profiles(first_name, last_name)
        `)
        .eq('session_id', sessionId)
        .single();

      if (sessionError) throw sessionError;

      // Verify user authorization
      if (role === 'patient' && session.patient_id !== userId) {
        throw new Error('Unauthorized: Patient mismatch');
      }
      if (role === 'provider' && session.provider_id !== userId) {
        throw new Error('Unauthorized: Provider mismatch');
      }

      // Update session status if this is the first join
      if (session.status === 'scheduled') {
        await supabase
          .from('telemedicine_sessions')
          .update({ 
            status: 'waiting',
            actual_start: new Date().toISOString()
          })
          .eq('id', session.id);
      }

      // Generate session credentials
      const sessionCredentials = {
        sessionId: session.session_id,
        userId,
        role,
        displayName: role === 'patient' 
          ? `${session.patient.first_name} ${session.patient.last_name}`
          : `Dr. ${session.provider.first_name} ${session.provider.last_name}`,
        meetingConfig: {
          video: true,
          audio: true,
          screen_sharing: role === 'provider',
          recording: session.recording_consent,
          chat: true
        }
      };

      return new Response(JSON.stringify({
        success: true,
        session,
        credentials: sessionCredentials,
        webrtcConfig: generateWebRTCConfig(sessionId, userId, role)
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  async endTelemedicineSession(req: Request): Promise<Response> {
    try {
      const { sessionId, duration, callQuality, technicalIssues, notes } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Update session
      const { data: session, error: sessionError } = await supabase
        .from('telemedicine_sessions')
        .update({
          status: 'completed',
          actual_end: new Date().toISOString(),
          duration_minutes: duration,
          call_quality: callQuality,
          technical_issues: technicalIssues || []
        })
        .eq('session_id', sessionId)
        .select()
        .single();

      if (sessionError) throw sessionError;

      // Create session notes if provided
      if (notes) {
        await supabase
          .from('telemedicine_notes')
          .insert({
            session_id: session.id,
            provider_id: session.provider_id,
            ...notes
          });
      }

      return new Response(JSON.stringify({
        success: true,
        session,
        message: 'Session ended successfully'
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // Push Notifications
  async sendPushNotification(req: Request): Promise<Response> {
    try {
      const { 
        userId, 
        title, 
        body, 
        data = {}, 
        notificationType, 
        scheduledFor 
      } = await req.json();

      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Get user's active devices
      const { data: devices, error: devicesError } = await supabase
        .from('mobile_devices')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .not('push_token', 'is', null);

      if (devicesError) throw devicesError;

      if (!devices || devices.length === 0) {
        return new Response(JSON.stringify({
          success: false,
          error: 'No active devices found for user'
        }), {
          headers: { 'Content-Type': 'application/json' },
          status: 404
        });
      }

      const notifications = [];

      // Create notification records for each device
      for (const device of devices) {
        const { data: notification, error: notificationError } = await supabase
          .from('push_notifications')
          .insert({
            user_id: userId,
            device_id: device.id,
            title,
            body,
            data,
            notification_type: notificationType,
            scheduled_for: scheduledFor || new Date().toISOString()
          })
          .select()
          .single();

        if (!notificationError) {
          notifications.push(notification);

          // Send to FCM/APNS (simplified)
          await sendToDevicePlatform(device, { title, body, data });
        }
      }

      return new Response(JSON.stringify({
        success: true,
        notifications,
        devicesNotified: devices.length
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // Voice Commands Processing
  async processVoiceCommand(req: Request): Promise<Response> {
    try {
      const { userId, deviceId, commandText, language = 'en' } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Parse voice command intent
      const { intent, parameters, confidence } = await parseVoiceIntent(commandText, language);

      // Save voice command record
      const { data: command, error: commandError } = await supabase
        .from('voice_commands')
        .insert({
          user_id: userId,
          device_id: deviceId,
          command_text: commandText,
          intent,
          parameters,
          confidence_score: confidence,
          language
        })
        .select()
        .single();

      if (commandError) throw commandError;

      // Execute command
      const executionResult = await executeVoiceCommand(intent, parameters, userId, supabase);

      // Update command with execution result
      await supabase
        .from('voice_commands')
        .update({
          execution_status: executionResult.success ? 'executed' : 'failed',
          response_text: executionResult.responseText,
          processing_time_ms: executionResult.processingTime
        })
        .eq('id', command.id);

      return new Response(JSON.stringify({
        success: true,
        command: {
          ...command,
          execution_result: executionResult
        }
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // Wearable Device Integration
  async syncWearableData(req: Request): Promise<Response> {
    try {
      const { deviceId, dataPoints } = await req.json();
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      // Get device info
      const { data: device, error: deviceError } = await supabase
        .from('wearable_devices')
        .select('*')
        .eq('device_id', deviceId)
        .single();

      if (deviceError) throw deviceError;

      const syncedData = [];
      const qualityIssues = [];

      // Process each data point
      for (const dataPoint of dataPoints) {
        // Validate data quality
        const qualityScore = assessDataQuality(dataPoint, device);
        
        if (qualityScore >= 0.7) {
          const { data: syncedPoint, error: syncError } = await supabase
            .from('wearable_data')
            .insert({
              device_id: device.id,
              patient_id: device.patient_id,
              data_type: dataPoint.type,
              value: dataPoint.value,
              unit: dataPoint.unit,
              recorded_at: dataPoint.timestamp,
              quality_score: qualityScore,
              metadata: dataPoint.metadata || {}
            })
            .select()
            .single();

          if (!syncError) {
            syncedData.push(syncedPoint);
          }
        } else {
          qualityIssues.push({
            dataPoint,
            qualityScore,
            reason: 'Low quality score'
          });
        }
      }

      // Update device last sync
      await supabase
        .from('wearable_devices')
        .update({ 
          last_sync: new Date().toISOString(),
          battery_level: dataPoints[0]?.batteryLevel 
        })
        .eq('id', device.id);

      return new Response(JSON.stringify({
        success: true,
        syncedData,
        qualityIssues,
        summary: {
          totalDataPoints: dataPoints.length,
          synced: syncedData.length,
          qualityIssues: qualityIssues.length
        }
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  },

  // User Preferences and Accessibility
  async updateUserPreferences(req: Request): Promise<Response> {
    try {
      const { 
        userId, 
        languagePreferences, 
        accessibilitySettings,
        notificationPreferences 
      } = await req.json();

      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      const updates = [];

      // Update language preferences
      if (languagePreferences) {
        const { data: langPrefs, error: langError } = await supabase
          .from('user_language_preferences')
          .upsert({
            user_id: userId,
            ...languagePreferences
          })
          .select()
          .single();

        if (!langError) updates.push({ type: 'language', data: langPrefs });
      }

      // Update accessibility settings
      if (accessibilitySettings) {
        const { data: accessSettings, error: accessError } = await supabase
          .from('accessibility_settings')
          .upsert({
            user_id: userId,
            ...accessibilitySettings
          })
          .select()
          .single();

        if (!accessError) updates.push({ type: 'accessibility', data: accessSettings });
      }

      // Update notification preferences (for patients)
      if (notificationPreferences) {
        const { data: notifPrefs, error: notifError } = await supabase
          .from('patient_app_preferences')
          .upsert({
            patient_id: userId, // Assuming userId is patient ID for patient users
            notification_preferences: notificationPreferences
          })
          .select()
          .single();

        if (!notifError) updates.push({ type: 'notifications', data: notifPrefs });
      }

      return new Response(JSON.stringify({
        success: true,
        updates,
        message: 'Preferences updated successfully'
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    } catch (error) {
      return new Response(JSON.stringify({
        success: false,
        error: error.message
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 500
      });
    }
  }
};

// Helper Functions
async function processSyncItem(item: any, supabase: any): Promise<any> {
  try {
    const { tableName, recordId, operation, data } = item;

    // Check for conflicts
    const { data: existingRecord } = await supabase
      .from(tableName)
      .select('*')
      .eq('id', recordId)
      .single();

    if (operation === 'insert') {
      if (existingRecord) {
        return {
          success: false,
          conflict: true,
          conflictData: {
            reason: 'Record already exists',
            existing: existingRecord,
            incoming: data
          }
        };
      }

      const { error } = await supabase
        .from(tableName)
        .insert(data);

      if (error) throw error;
      return { success: true };
    }

    if (operation === 'update') {
      if (!existingRecord) {
        return {
          success: false,
          conflict: true,
          conflictData: {
            reason: 'Record not found for update',
            incoming: data
          }
        };
      }

      const { error } = await supabase
        .from(tableName)
        .update(data)
        .eq('id', recordId);

      if (error) throw error;
      return { success: true };
    }

    if (operation === 'delete') {
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', recordId);

      if (error) throw error;
      return { success: true };
    }

    return { success: false, error: 'Unknown operation' };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function getServerChanges(deviceId: string, lastSyncTimestamp: string, supabase: any): Promise<any[]> {
  // Get changes from server since last sync
  // This is simplified - real implementation would track changes per table
  
  const changes = [];
  
  try {
    // Example: Get updated appointments
    const { data: appointments } = await supabase
      .from('appointments')
      .select('*')
      .gte('updated_at', lastSyncTimestamp)
      .limit(100);

    if (appointments) {
      changes.push({
        tableName: 'appointments',
        records: appointments,
        operation: 'sync'
      });
    }

    return changes;
  } catch (error) {
    console.error('Error getting server changes:', error);
    return [];
  }
}

function generateJoinToken(role: string, userId: string): string {
  // Generate a secure token for joining sessions
  // In production, this would be a proper JWT or secure token
  return Buffer.from(`${role}:${userId}:${Date.now()}`).toString('base64');
}

async function sendTelemedicineNotification(userId: string, role: string, session: any, supabase: any): Promise<void> {
  const title = role === 'patient' 
    ? 'Your Telemedicine Appointment is Ready'
    : 'Telemedicine Session Available';
    
  const body = role === 'patient'
    ? 'Your virtual appointment is ready to start. Tap to join.'
    : `Virtual appointment with patient is ready to start.`;

  // This would typically call the push notification service
  await supabase.from('push_notifications').insert({
    user_id: userId,
    title,
    body,
    notification_type: 'telemedicine_ready',
    data: {
      sessionId: session.session_id,
      joinUrl: role === 'patient' ? session.join_url_patient : session.join_url_provider
    }
  });
}

function generateWebRTCConfig(sessionId: string, userId: string, role: string): any {
  return {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ],
    roomId: sessionId,
    userId,
    role,
    constraints: {
      video: { width: 640, height: 480 },
      audio: true
    }
  };
}

async function sendToDevicePlatform(device: any, notification: any): Promise<void> {
  // Simulate sending to FCM/APNS
  // In production, this would integrate with actual push services
  console.log(`Sending notification to ${device.platform} device:`, notification);
}

async function parseVoiceIntent(commandText: string, language: string): Promise<any> {
  // Simplified intent parsing
  // In production, this would use NLP services like Dialogflow, Lex, etc.
  
  const lowerCommand = commandText.toLowerCase();
  
  if (lowerCommand.includes('navigate') || lowerCommand.includes('go to')) {
    return {
      intent: 'navigate',
      parameters: { destination: extractDestination(lowerCommand) },
      confidence: 0.85
    };
  }
  
  if (lowerCommand.includes('search') || lowerCommand.includes('find')) {
    return {
      intent: 'search',
      parameters: { query: extractSearchQuery(lowerCommand) },
      confidence: 0.80
    };
  }
  
  if (lowerCommand.includes('call') || lowerCommand.includes('phone')) {
    return {
      intent: 'make_call',
      parameters: { contact: extractContact(lowerCommand) },
      confidence: 0.90
    };
  }
  
  return {
    intent: 'unknown',
    parameters: {},
    confidence: 0.20
  };
}

async function executeVoiceCommand(intent: string, parameters: any, userId: string, supabase: any): Promise<any> {
  const startTime = Date.now();
  
  try {
    switch (intent) {
      case 'navigate':
        return {
          success: true,
          responseText: `Navigating to ${parameters.destination}`,
          processingTime: Date.now() - startTime,
          action: {
            type: 'navigate',
            destination: parameters.destination
          }
        };
        
      case 'search':
        // Perform search
        const { data: searchResults } = await supabase
          .from('patients')
          .select('id, first_name, last_name, mrn')
          .ilike('first_name', `%${parameters.query}%`)
          .limit(5);
          
        return {
          success: true,
          responseText: `Found ${searchResults?.length || 0} results for "${parameters.query}"`,
          processingTime: Date.now() - startTime,
          action: {
            type: 'search_results',
            results: searchResults || []
          }
        };
        
      case 'make_call':
        return {
          success: true,
          responseText: `Initiating call to ${parameters.contact}`,
          processingTime: Date.now() - startTime,
          action: {
            type: 'make_call',
            contact: parameters.contact
          }
        };
        
      default:
        return {
          success: false,
          responseText: "I didn't understand that command. Please try again.",
          processingTime: Date.now() - startTime
        };
    }
  } catch (error) {
    return {
      success: false,
      responseText: "There was an error processing your command.",
      processingTime: Date.now() - startTime,
      error: error.message
    };
  }
}

function assessDataQuality(dataPoint: any, device: any): number {
  let score = 1.0;
  
  // Check for reasonable values
  if (dataPoint.type === 'heart_rate') {
    if (dataPoint.value < 30 || dataPoint.value > 200) score -= 0.4;
  }
  
  if (dataPoint.type === 'blood_pressure_systolic') {
    if (dataPoint.value < 70 || dataPoint.value > 250) score -= 0.4;
  }
  
  // Check timestamp freshness
  const now = new Date();
  const dataTime = new Date(dataPoint.timestamp);
  const ageMinutes = (now.getTime() - dataTime.getTime()) / (1000 * 60);
  
  if (ageMinutes > 60) score -= 0.2; // Older than 1 hour
  if (ageMinutes > 1440) score -= 0.3; // Older than 1 day
  
  // Check device connection quality
  if (device.connection_status !== 'connected') score -= 0.3;
  
  return Math.max(score, 0);
}

function extractDestination(command: string): string {
  const patterns = [
    /navigate to (.+)/,
    /go to (.+)/,
    /open (.+)/
  ];
  
  for (const pattern of patterns) {
    const match = command.match(pattern);
    if (match) return match[1].trim();
  }
  
  return 'unknown';
}

function extractSearchQuery(command: string): string {
  const patterns = [
    /search for (.+)/,
    /find (.+)/,
    /look for (.+)/
  ];
  
  for (const pattern of patterns) {
    const match = command.match(pattern);
    if (match) return match[1].trim();
  }
  
  return command.replace(/search|find|look for/gi, '').trim();
}

function extractContact(command: string): string {
  const patterns = [
    /call (.+)/,
    /phone (.+)/,
    /dial (.+)/
  ];
  
  for (const pattern of patterns) {
    const match = command.match(pattern);
    if (match) return match[1].trim();
  }
  
  return 'unknown';
}