import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Phone, PhoneCall, PhoneOff, Volume2, Mic, X } from 'lucide-react';
import { ivrService } from '../services/ivrService';
import { IVRCall } from '../types';
import VoiceEnabledButton from './VoiceEnabledButton';
import { speechService } from '../services/speechService';

interface IVRInterfaceProps {
  onClose: () => void;
}

const IVRInterface: React.FC<IVRInterfaceProps> = ({ onClose }) => {
  const { t, i18n } = useTranslation();
  const [phoneNumber, setPhoneNumber] = useState('+91 98765 43210');
  const [currentCall, setCurrentCall] = useState<IVRCall | null>(null);
  const [callStatus, setCallStatus] = useState<string>('');
  const [callLog, setCallLog] = useState<string[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    // Welcome message when component mounts
    speechService.speak(t('ivr.welcome'), i18n.language);
  }, [i18n.language, t]);

  const addToCallLog = (message: string) => {
    setCallLog(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const handleInitiateCall = async (purpose: IVRCall['purpose']) => {
    if (!phoneNumber.trim()) {
      setCallStatus('Please enter a phone number');
      await speechService.speak('Please enter a phone number', i18n.language);
      return;
    }

    try {
      setIsConnecting(true);
      setCallStatus('Initiating call...');
      addToCallLog('Call initiated');
      
      await speechService.speak('Connecting your call, please wait', i18n.language);
      
      const call = await ivrService.initiateCall(phoneNumber, purpose, i18n.language);
      setCurrentCall(call);
      setCallStatus('Call connected. Please follow the voice prompts.');
      addToCallLog('Call connected');
      
      // Simulate LPG-style booking flow
      await simulateLPGFlow(purpose);
      
    } catch (error) {
      setCallStatus('Call failed. Please try again.');
      addToCallLog('Call failed');
      await speechService.speak('Call failed, please try again', i18n.language);
      console.error('IVR call error:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const simulateLPGFlow = async (purpose: IVRCall['purpose']) => {
    const steps = [
      { message: 'Welcome to MediTech automated booking system', delay: 2000 },
      { message: 'Your call is important to us', delay: 1500 },
      { message: 'Please stay on the line while we process your request', delay: 2000 },
      { message: 'Press 1 for appointment booking, 2 for prescription status, 3 for emergency', delay: 3000 },
      { message: 'You have selected option 1 - Appointment booking', delay: 2000 },
      { message: 'Please hold while we connect you to our booking system', delay: 2000 },
      { message: 'Thank you for choosing MediTech. Your appointment request has been received.', delay: 3000 },
      { message: 'You will receive a confirmation SMS shortly', delay: 2000 },
      { message: 'Have a healthy day!', delay: 1000 }
    ];

    for (const step of steps) {
      setCallStatus(step.message);
      addToCallLog(step.message);
      await speechService.speak(step.message, i18n.language);
      await new Promise(resolve => setTimeout(resolve, step.delay));
    }

    setCallStatus('Call completed successfully.');
    addToCallLog('Call completed');
    setCurrentCall(null);
  };

  const handleEndCall = async () => {
    if (currentCall) {
      ivrService.endCall(currentCall.id);
      setCurrentCall(null);
      setCallStatus('Call ended.');
      addToCallLog('Call ended by user');
      await speechService.speak('Call ended', i18n.language);
    }
  };

  const simulateLPGBooking = async () => {
    if (!phoneNumber.trim()) {
      setCallStatus('Please enter a phone number');
      await speechService.speak('Please enter a phone number', i18n.language);
      return;
    }

    setCallStatus('Starting LPG-style booking system...');
    addToCallLog('LPG-style booking initiated');
    await speechService.speak('Starting LPG style booking system', i18n.language);
    
    await ivrService.simulateLPGBooking(phoneNumber, i18n.language);
    
    setCallStatus('Booking system demo completed.');
    addToCallLog('LPG booking demo completed');
    await speechService.speak('Booking system demo completed', i18n.language);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-500 to-blue-500">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Phone size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                IVR System
              </h2>
              <p className="text-white/80 text-sm">
                Voice-based booking system like LPG
              </p>
            </div>
          </div>
          <VoiceEnabledButton
            onClick={onClose}
            variant="secondary"
            size="sm"
            className="bg-white/20 hover:bg-white/30 text-white border-0"
            voiceLabel="Close IVR"
            icon={X}
          >
            <span className="sr-only">Close</span>
          </VoiceEnabledButton>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Phone Number Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              📞 Phone Number
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all min-h-[48px]"
              disabled={!!currentCall || isConnecting}
            />
          </div>

          {/* Call Status */}
          {callStatus && (
            <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl border border-blue-200 dark:border-blue-700">
              <div className="flex items-center space-x-2">
                <Volume2 size={16} className="text-blue-600 dark:text-blue-400" />
                <p className="text-sm text-blue-800 dark:text-blue-200 font-medium">{callStatus}</p>
              </div>
            </div>
          )}

          {/* Current Call Info */}
          {currentCall && (
            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <div>
                    <p className="font-medium text-green-800 dark:text-green-200">
                      📞 Call Active
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-300">
                      Purpose: {currentCall.purpose} | Language: {currentCall.language}
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-300">
                      Step: {currentCall.currentStep + 1} of {currentCall.steps.length}
                    </p>
                  </div>
                </div>
                <VoiceEnabledButton
                  onClick={handleEndCall}
                  variant="danger"
                  size="sm"
                  icon={PhoneOff}
                  voiceLabel="End call"
                >
                  End Call
                </VoiceEnabledButton>
              </div>
            </div>
          )}

          {/* IVR Options */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
              🎯 Select Service
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <VoiceEnabledButton
                onClick={() => handleInitiateCall('appointment')}
                disabled={!!currentCall || isConnecting || !phoneNumber.trim()}
                variant="primary"
                className="w-full justify-start"
                icon={PhoneCall}
                voiceLabel="Book appointment via IVR"
                loading={isConnecting}
              >
                📅 Book Appointment
              </VoiceEnabledButton>

              <VoiceEnabledButton
                onClick={() => handleInitiateCall('prescription')}
                disabled={!!currentCall || isConnecting || !phoneNumber.trim()}
                variant="success"
                className="w-full justify-start"
                icon={PhoneCall}
                voiceLabel="Check prescription via IVR"
                loading={isConnecting}
              >
                💊 Check Prescription
              </VoiceEnabledButton>

              <VoiceEnabledButton
                onClick={() => handleInitiateCall('reminder')}
                disabled={!!currentCall || isConnecting || !phoneNumber.trim()}
                variant="warning"
                className="w-full justify-start"
                icon={PhoneCall}
                voiceLabel="Set reminder via IVR"
                loading={isConnecting}
              >
                🔔 Set Reminder
              </VoiceEnabledButton>

              <VoiceEnabledButton
                onClick={() => handleInitiateCall('emergency')}
                disabled={!!currentCall || isConnecting || !phoneNumber.trim()}
                variant="danger"
                className="w-full justify-start"
                icon={PhoneCall}
                voiceLabel="Emergency call"
                loading={isConnecting}
              >
                🚨 Emergency
              </VoiceEnabledButton>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <VoiceEnabledButton
                onClick={simulateLPGBooking}
                disabled={!!currentCall || isConnecting || !phoneNumber.trim()}
                variant="info"
                className="w-full justify-start"
                icon={Phone}
                voiceLabel="LPG style booking demo"
                loading={isConnecting}
              >
                🔥 LPG-Style Booking Demo
              </VoiceEnabledButton>
            </div>
          </div>

          {/* Call Log */}
          {callLog.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900 dark:text-white">📋 Call Log</h4>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 max-h-32 overflow-y-auto">
                {callLog.map((log, index) => (
                  <p key={index} className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                    {log}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-200 dark:border-purple-700">
            <h4 className="font-medium text-purple-800 dark:text-purple-200 mb-2">📋 How it works:</h4>
            <div className="text-xs text-purple-700 dark:text-purple-300 space-y-1">
              <p>• Enter your phone number above</p>
              <p>• Select a service to initiate IVR call</p>
              <p>• Listen to voice prompts during the call</p>
              <p>• The system works like LPG gas booking</p>
              <p>• All interactions are voice-guided</p>
              <p>• Integration ready for Twilio/Asterisk</p>
              <p>• Supports multiple Indian languages</p>
            </div>
          </div>

          {/* IVR Integration Placeholder */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl p-4 border border-yellow-200 dark:border-yellow-700">
            <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">🔧 IVR Integration Ready:</h4>
            <div className="text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
              <p>• Twilio Voice API integration point</p>
              <p>• Asterisk PBX compatibility</p>
              <p>• Custom IVR flow configuration</p>
              <p>• Real-time call routing</p>
              <p>• Multi-language voice prompts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IVRInterface;