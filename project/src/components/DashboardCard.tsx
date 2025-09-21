import React from 'react';
import { DivideIcon as LucideIcon } from 'lucide-react';
import VoiceEnabledButton from './VoiceEnabledButton';
import { VoiceCommand } from '../types';

interface DashboardCardProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  onClick: () => void;
  color?: 'blue' | 'green' | 'purple' | 'red' | 'orange' | 'teal';
  voiceCommands?: VoiceCommand[];
}

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  description,
  icon: Icon,
  onClick,
  color = 'blue',
  voiceCommands = []
}) => {
  const colorClasses = {
    blue: 'from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600',
    green: 'from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600',
    purple: 'from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600',
    red: 'from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600',
    orange: 'from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600',
    teal: 'from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600'
  };

  return (
    <VoiceEnabledButton
      onClick={onClick}
      className={`
        bg-gradient-to-br ${colorClasses[color]} 
        text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl 
        min-h-[160px] flex flex-col justify-between
        border-0 w-full h-full
      `}
      voiceLabel={title}
    >
      <div className="flex items-center justify-center mb-4">
        <Icon size={40} className="drop-shadow-lg" />
      </div>
      
      <div>
        <h3 className="text-xl font-bold mb-2 text-center">{title}</h3>
        {description && (
          <p className="text-sm opacity-90 text-center leading-relaxed">{description}</p>
        )}
      </div>
    </VoiceEnabledButton>
  );
};

export default DashboardCard;