import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { speechService } from '../services/speechService';
import { DivideIcon as LucideIcon } from 'lucide-react';

interface VoiceEnabledButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
  icon?: LucideIcon;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  voiceLabel?: string;
  loading?: boolean;
}

const VoiceEnabledButton: React.FC<VoiceEnabledButtonProps> = ({
  children,
  onClick,
  className = '',
  disabled = false,
  icon: Icon,
  variant = 'primary',
  size = 'md',
  voiceLabel,
  loading = false
}) => {
  const { i18n } = useTranslation();
  const [isPressed, setIsPressed] = useState(false);

  const variantClasses = {
    primary: 'bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl',
    secondary: 'bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white shadow-md hover:shadow-lg',
    success: 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg hover:shadow-xl',
    danger: 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl',
    warning: 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white shadow-lg hover:shadow-xl',
    info: 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg hover:shadow-xl'
  };

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm min-h-[44px] rounded-lg',
    md: 'px-6 py-3 text-base min-h-[48px] rounded-xl',
    lg: 'px-8 py-4 text-lg min-h-[52px] rounded-xl',
    xl: 'px-10 py-5 text-xl min-h-[56px] rounded-2xl'
  };

  const handleClick = async () => {
    if (disabled || loading) return;

    setIsPressed(true);
    
    try {
      // Get the text to speak
      const textToSpeak = voiceLabel || (typeof children === 'string' ? children : 'Button pressed');
      
      // Announce button press with voice feedback
      await speechService.announceButtonPress(textToSpeak, i18n.language);
      
      // Execute the actual click handler
      onClick();
    } catch (error) {
      console.error('Voice feedback error:', error);
      // Still execute the click handler even if voice fails
      onClick();
    } finally {
      setTimeout(() => setIsPressed(false), 200);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled || loading}
      className={`
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        font-semibold
        transform transition-all duration-200 ease-in-out
        ${isPressed ? 'scale-95' : 'hover:scale-105'}
        active:scale-95
        focus:outline-none focus:ring-4 focus:ring-blue-300 focus:ring-opacity-50
        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:hover:scale-100
        flex items-center justify-center space-x-2
        relative overflow-hidden
        ${className}
      `}
      style={{
        minWidth: size === 'sm' ? '44px' : size === 'md' ? '48px' : size === 'lg' ? '52px' : '56px'
      }}
    >
      {/* Loading spinner */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-20">
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
      
      {/* Button content */}
      <div className={`flex items-center space-x-2 ${loading ? 'opacity-50' : ''}`}>
        {Icon && <Icon size={size === 'sm' ? 16 : size === 'md' ? 20 : size === 'lg' ? 24 : 28} />}
        <span>{children}</span>
      </div>
      
      {/* Ripple effect */}
      {isPressed && (
        <div className="absolute inset-0 bg-white opacity-20 rounded-full animate-ping"></div>
      )}
    </button>
  );
};

export default VoiceEnabledButton;