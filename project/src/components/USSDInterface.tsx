import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Phone, Hash, X, Send } from 'lucide-react';
import { ussdService } from '../services/ussdService';
import VoiceEnabledButton from './VoiceEnabledButton';
import { speechService } from '../services/speechService';

interface USSDInterfaceProps {
  onClose: () => void;
}

const USSDInterface: React.FC<USSDInterfaceProps> = ({ onClose }) => {
  const { t, i18n } = useTranslation();
  const [phoneNumber, setPhoneNumber] = useState('+91 98765 43210');
  const [ussdCode, setUssdCode] = useState('*123#');
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [sessionHistory, setSessionHistory] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    // Welcome message
    speechService.speak('USSD Interface ready', i18n.language);
  }, [i18n.language]);

  const startUSSDSession = async () => {
    try {
      setIsActive(true);
      setSessionHistory([]);
      
      await speechService.speak('Starting USSD session', i18n.language);
      
      const response = await ussdService.simulateUSSDDial(phoneNumber, ussdCode);
      const session = ussdService.getCurrentSession();
      
      setCurrentSession(session);
      setSessionHistory([response]);
      
      await speechService.speak('USSD menu loaded', i18n.language);
    } catch (error) {
      console.error('Error starting USSD session:', error);
      await speechService.speak('Error starting USSD session', i18n.language);
    }
  };

  const sendUSSDInput = async () => {
    if (!currentSession || !currentInput.trim()) return;

    try {
      const response = await ussdService.processInput(currentSession.id, currentInput);
      
      setSessionHistory(prev => [
        ...prev,
        `> ${currentInput}`,
        response
      ]);
      
      setCurrentInput('');
      
      // Check if session ended
      if (response.includes('Thank you') || response.includes('धन्यवाद')) {
        setIsActive(false);
        setCurrentSession(null);
        await speechService.speak('USSD session ended', i18n.language);
      } else {
        await speechService.speak('Option selected', i18n.language);
      }
    } catch (error) {
      console.error('Error processing USSD input:', error);
      await speechService.speak('Error processing input', i18n.language);
    }
  };

  const handleKeypadPress = async (key: string) => {
    setCurrentInput(prev => prev + key);
    await speechService.announceButtonPress(key, i18n.language);
  };

  const clearInput = () => {
    setCurrentInput('');
  };

  const endSession = async () => {
    if (currentSession) {
      ussdService.endSession(currentSession.id);
      setCurrentSession(null);
      setIsActive(false);
      await speechService.speak('USSD session ended', i18n.language);
    }
  };

  const keypadButtons = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['*', '0', '#']
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-orange-500 to-red-500">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Hash size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                USSD Service
              </h2>
              <p className="text-white/80 text-sm">
                Unstructured Supplementary Service Data
              </p>
            </div>
          </div>
          <VoiceEnabledButton
            onClick={onClose}
            variant="secondary"
            size="sm"
            className="bg-white/20 hover:bg-white/30 text-white border-0"
            voiceLabel="Close USSD"
            icon={X}
          >
            <span className="sr-only">Close</span>
          </VoiceEnabledButton>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Phone Setup */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                📱 Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white min-h-[48px]"
                disabled={isActive}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                📞 USSD Code
              </label>
              <input
                type="text"
                value={ussdCode}
                onChange={(e) => setUssdCode(e.target.value)}
                placeholder="*123#"
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white min-h-[48px]"
                disabled={isActive}
              />
            </div>
          </div>

          {/* USSD Screen */}
          <div className="bg-black rounded-xl p-4 min-h-[300px] font-mono text-green-400 text-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
                <span className="text-xs">
                  {isActive ? 'USSD Active' : 'USSD Inactive'}
                </span>
              </div>
              <span className="text-xs text-gray-400">
                {phoneNumber}
              </span>
            </div>

            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
              {sessionHistory.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <Hash size={32} className="mx-auto mb-2 opacity-50" />
                  <p>Dial {ussdCode} to start</p>
                </div>
              ) : (
                sessionHistory.map((message, index) => (
                  <div key={index} className={`${
                    message.startsWith('>') 
                      ? 'text-yellow-400 font-bold' 
                      : 'text-green-400'
                  }`}>
                    {message}
                  </div>
                ))
              )}
            </div>

            {isActive && (
              <div className="border-t border-gray-700 pt-2">
                <div className="flex items-center space-x-2">
                  <span className="text-yellow-400">Input:</span>
                  <span className="text-white bg-gray-800 px-2 py-1 rounded min-w-[20px]">
                    {currentInput || '_'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="space-y-4">
            {!isActive ? (
              <VoiceEnabledButton
                onClick={startUSSDSession}
                variant="primary"
                size="lg"
                className="w-full"
                icon={Phone}
                voiceLabel="Dial USSD code"
              >
                📞 Dial {ussdCode}
              </VoiceEnabledButton>
            ) : (
              <div className="space-y-4">
                {/* Keypad */}
                <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
                  {keypadButtons.map((row, rowIndex) => 
                    row.map((key) => (
                      <VoiceEnabledButton
                        key={key}
                        onClick={() => handleKeypadPress(key)}
                        variant="secondary"
                        size="lg"
                        className="aspect-square text-xl font-bold"
                        voiceLabel={`Press ${key}`}
                      >
                        {key}
                      </VoiceEnabledButton>
                    ))
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <VoiceEnabledButton
                    onClick={sendUSSDInput}
                    variant="primary"
                    className="flex-1"
                    icon={Send}
                    voiceLabel="Send input"
                    disabled={!currentInput.trim()}
                  >
                    Send
                  </VoiceEnabledButton>
                  <VoiceEnabledButton
                    onClick={clearInput}
                    variant="secondary"
                    voiceLabel="Clear input"
                  >
                    Clear
                  </VoiceEnabledButton>
                  <VoiceEnabledButton
                    onClick={endSession}
                    variant="danger"
                    voiceLabel="End USSD session"
                  >
                    End
                  </VoiceEnabledButton>
                </div>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-xl p-4 border border-orange-200 dark:border-orange-700">
            <h4 className="font-medium text-orange-800 dark:text-orange-200 mb-2">📋 How USSD Works:</h4>
            <div className="text-xs text-orange-700 dark:text-orange-300 space-y-1">
              <p>• Dial *123# to access MediTech services</p>
              <p>• Use number keys to navigate menus</p>
              <p>• Works on any mobile phone (no internet needed)</p>
              <p>• Available 24/7 in multiple languages</p>
              <p>• Perfect for rural areas with poor connectivity</p>
            </div>
          </div>

          {/* Common USSD Codes */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">📞 Common MediTech USSD Codes:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">*123#</span>
                <span className="text-gray-900 dark:text-white">Main Menu</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">*123*1#</span>
                <span className="text-gray-900 dark:text-white">Book Appointment</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">*123*2#</span>
                <span className="text-gray-900 dark:text-white">Check Prescription</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">*123*9#</span>
                <span className="text-gray-900 dark:text-white">Emergency</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default USSDInterface;