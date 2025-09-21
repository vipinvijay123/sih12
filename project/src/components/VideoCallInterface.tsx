import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Video, VideoOff, Mic, MicOff, Phone, PhoneOff, Settings, X } from 'lucide-react';
import { videoCallService } from '../services/videoCallService';
import { User } from '../types';
import VoiceEnabledButton from './VoiceEnabledButton';
import { speechService } from '../services/speechService';

interface VideoCallInterfaceProps {
  onClose: () => void;
  user: User;
  targetUserId?: string;
  targetUserName?: string;
}

const VideoCallInterface: React.FC<VideoCallInterfaceProps> = ({ 
  onClose, 
  user, 
  targetUserId,
  targetUserName 
}) => {
  const { t, i18n } = useTranslation();
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [callStatus, setCallStatus] = useState<'connecting' | 'connected' | 'ended'>('connecting');
  const [callDuration, setCallDuration] = useState(0);
  const [currentCall, setCurrentCall] = useState<any>(null);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const callTimerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    initializeCall();
    return () => {
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (callStatus === 'connected') {
      callTimerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    
    return () => {
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    };
  }, [callStatus]);

  const initializeCall = async () => {
    try {
      await speechService.speak('Initializing video call', i18n.language);
      
      if (targetUserId) {
        const call = await videoCallService.initializeCall(user.id, targetUserId);
        setCurrentCall(call);
      }
      
      // Initialize local video stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      // Simulate connection after 3 seconds
      setTimeout(() => {
        setCallStatus('connected');
        speechService.speak('Call connected', i18n.language);
      }, 3000);
      
    } catch (error) {
      console.error('Error initializing video call:', error);
      await speechService.speak('Error starting video call', i18n.language);
    }
  };

  const toggleVideo = async () => {
    setIsVideoEnabled(!isVideoEnabled);
    await speechService.announceButtonPress(
      isVideoEnabled ? 'Video disabled' : 'Video enabled',
      i18n.language
    );
    
    // Toggle video track
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !isVideoEnabled;
      }
    }
  };

  const toggleAudio = async () => {
    setIsAudioEnabled(!isAudioEnabled);
    await speechService.announceButtonPress(
      isAudioEnabled ? 'Audio muted' : 'Audio unmuted',
      i18n.language
    );
    
    // Toggle audio track
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !isAudioEnabled;
      }
    }
  };

  const endCall = async () => {
    try {
      if (currentCall) {
        await videoCallService.endCall(currentCall.id);
      }
      
      // Stop all media tracks
      if (localVideoRef.current?.srcObject) {
        const stream = localVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      
      setCallStatus('ended');
      await speechService.speak('Call ended', i18n.language);
      
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Error ending call:', error);
      onClose();
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-900/80 backdrop-blur-sm">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
            <Video size={20} className="text-white" />
          </div>
          <div>
            <h2 className="text-white font-semibold">
              {callStatus === 'connecting' ? 'Connecting...' : 
               callStatus === 'connected' ? `Call with ${targetUserName || 'Doctor'}` :
               'Call Ended'}
            </h2>
            <p className="text-gray-300 text-sm">
              {callStatus === 'connected' ? formatDuration(callDuration) : 
               callStatus === 'connecting' ? 'Please wait...' : 'Thank you'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            callStatus === 'connected' ? 'bg-green-500 animate-pulse' :
            callStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
            'bg-red-500'
          }`}></div>
          <span className="text-white text-sm capitalize">{callStatus}</span>
        </div>
      </div>

      {/* Video Area */}
      <div className="flex-1 relative">
        {/* Remote Video */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
          poster="https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
        />
        
        {/* Local Video */}
        <div className="absolute top-4 right-4 w-48 h-36 bg-gray-800 rounded-xl overflow-hidden shadow-2xl border-2 border-white/20">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${!isVideoEnabled ? 'hidden' : ''}`}
          />
          {!isVideoEnabled && (
            <div className="w-full h-full flex items-center justify-center bg-gray-700">
              <VideoOff size={32} className="text-gray-400" />
            </div>
          )}
        </div>

        {/* Call Status Overlay */}
        {callStatus === 'connecting' && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
              <h3 className="text-2xl font-bold text-white mb-2">Connecting...</h3>
              <p className="text-gray-300">Please wait while we connect your call</p>
            </div>
          </div>
        )}

        {callStatus === 'ended' && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <PhoneOff size={32} className="text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Call Ended</h3>
              <p className="text-gray-300">Thank you for using MediTech</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-6 bg-gray-900/90 backdrop-blur-sm">
        <div className="flex items-center justify-center space-x-6">
          <VoiceEnabledButton
            onClick={toggleAudio}
            variant={isAudioEnabled ? "secondary" : "danger"}
            size="lg"
            className="w-16 h-16 rounded-full"
            voiceLabel={isAudioEnabled ? "Mute audio" : "Unmute audio"}
            icon={isAudioEnabled ? Mic : MicOff}
            disabled={callStatus !== 'connected'}
          >
            <span className="sr-only">{isAudioEnabled ? 'Mute' : 'Unmute'}</span>
          </VoiceEnabledButton>

          <VoiceEnabledButton
            onClick={endCall}
            variant="danger"
            size="xl"
            className="w-20 h-20 rounded-full bg-red-500 hover:bg-red-600"
            voiceLabel="End call"
            icon={PhoneOff}
          >
            <span className="sr-only">End Call</span>
          </VoiceEnabledButton>

          <VoiceEnabledButton
            onClick={toggleVideo}
            variant={isVideoEnabled ? "secondary" : "danger"}
            size="lg"
            className="w-16 h-16 rounded-full"
            voiceLabel={isVideoEnabled ? "Turn off video" : "Turn on video"}
            icon={isVideoEnabled ? Video : VideoOff}
            disabled={callStatus !== 'connected'}
          >
            <span className="sr-only">{isVideoEnabled ? 'Video Off' : 'Video On'}</span>
          </VoiceEnabledButton>
        </div>

        {/* Additional Controls */}
        <div className="flex items-center justify-center space-x-4 mt-4">
          <VoiceEnabledButton
            onClick={() => console.log('Settings')}
            variant="secondary"
            size="sm"
            className="bg-gray-700 hover:bg-gray-600 text-white border-0"
            voiceLabel="Call settings"
            icon={Settings}
            disabled={callStatus !== 'connected'}
          >
            Settings
          </VoiceEnabledButton>
        </div>
      </div>
    </div>
  );
};

export default VideoCallInterface;