import React from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useVoiceCommands } from '../hooks/useVoiceCommands';
import { useTranslation } from 'react-i18next';
import { VoiceCommand } from '../types';
import { speechService } from '../services/speechService';

interface VoiceButtonProps {
  commands?: VoiceCommand[];
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary';
  onPress?: () => void;
  label?: string;
}

const VoiceButton: React.FC<VoiceButtonProps> = ({
  commands = [],
  className = '',
  size = 'md',
  variant = 'primary',
  onPress,
  label
}) => {
  const { t, i18n } = useTranslation();
  const { isListening, startListening, isSupported } = useVoiceCommands(commands);

  if (!isSupported) return null;

  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24
  };

  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-200'
  };

  const handleClick = () => {
    if (label) {
      speechService.announceButtonPress(label, i18n.language);
    }
    if (onPress) {
      onPress();
    }
    startListening();
  };

  return (
    <button
      onClick={handleClick}
      disabled={isListening}
      className={`
        ${sizeClasses[size]} 
        ${variantClasses[variant]}
        ${isListening ? 'animate-pulse bg-red-500 hover:bg-red-600' : ''}
        rounded-full shadow-lg transition-all duration-200 
        focus:outline-none focus:ring-4 focus:ring-blue-300 
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
      title={isListening ? t('voice.listening') : t('voice.speak')}
      aria-label={isListening ? t('voice.listening') : t('voice.voiceCommand')}
    >
      {isListening ? (
        <MicOff size={iconSizes[size]} className="animate-pulse" />
      ) : (
        <Mic size={iconSizes[size]} />
      )}
    </button>
  );
};

export default VoiceButton;