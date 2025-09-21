import { supabase } from './supabase';

interface VideoCallSession {
  id: string;
  doctor_id: string;
  patient_id: string;
  room_id: string;
  status: 'pending' | 'active' | 'ended';
  started_at?: string;
  ended_at?: string;
}

class VideoCallService {
  private currentCall: VideoCallSession | null = null;

  // Initialize video call session
  async initializeCall(doctorId: string, patientId: string): Promise<VideoCallSession> {
    try {
      const roomId = this.generateRoomId();
      
      const { data, error } = await supabase
        .from('video_calls')
        .insert([{
          doctor_id: doctorId,
          patient_id: patientId,
          room_id: roomId,
          status: 'pending',
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      
      this.currentCall = data;
      return data;
    } catch (error) {
      console.error('Error initializing video call:', error);
      throw error;
    }
  }

  // Start video call
  async startCall(callId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('video_calls')
        .update({ 
          status: 'active',
          started_at: new Date().toISOString()
        })
        .eq('id', callId);

      if (error) throw error;
    } catch (error) {
      console.error('Error starting video call:', error);
      throw error;
    }
  }

  // End video call
  async endCall(callId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('video_calls')
        .update({ 
          status: 'ended',
          ended_at: new Date().toISOString()
        })
        .eq('id', callId);

      if (error) throw error;
      this.currentCall = null;
    } catch (error) {
      console.error('Error ending video call:', error);
      throw error;
    }
  }

  // Generate unique room ID
  private generateRoomId(): string {
    return `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get current call
  getCurrentCall(): VideoCallSession | null {
    return this.currentCall;
  }

  // Join call (for WebRTC integration)
  async joinCall(roomId: string): Promise<string> {
    // This would integrate with WebRTC service like Jitsi, Agora, or custom WebRTC
    const callUrl = `https://meet.meditech.com/${roomId}`;
    return callUrl;
  }
}

export const videoCallService = new VideoCallService();