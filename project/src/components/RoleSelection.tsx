import React from 'react';
import { useTranslation } from 'react-i18next';
import { User, Stethoscope, Users, Pill, Heart, ArrowRight } from 'lucide-react';
import { User as UserType } from '../types';
import VoiceEnabledButton from './VoiceEnabledButton';
import LanguageSwitch from './LanguageSwitch';

interface RoleSelectionProps {
  onRoleSelect: (role: UserType['role']) => void;
}

const RoleSelection: React.FC<RoleSelectionProps> = ({ onRoleSelect }) => {
  const { t } = useTranslation();

  const roles = [
    {
      key: 'patient' as UserType['role'],
      icon: User,
      gradient: 'from-blue-500 via-cyan-500 to-teal-500',
      description: 'Book appointments, consult doctors, manage health records',
      emoji: '🏥'
    },
    {
      key: 'doctor' as UserType['role'],
      icon: Stethoscope,
      gradient: 'from-green-500 via-emerald-500 to-teal-500',
      description: 'Manage patients, conduct consultations, write prescriptions',
      emoji: '👨‍⚕️'
    },
    {
      key: 'health_worker' as UserType['role'],
      icon: Users,
      gradient: 'from-purple-500 via-violet-500 to-indigo-500',
      description: 'Register patients, manage queues, handle emergencies',
      emoji: '👩‍⚕️'
    },
    {
      key: 'pharmacist' as UserType['role'],
      icon: Pill,
      gradient: 'from-orange-500 via-red-500 to-pink-500',
      description: 'Verify prescriptions, manage inventory, dispense medicines',
      emoji: '💊'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl animate-pulse">
            <Heart size={48} className="text-white" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            {t('app.name')}
          </h1>
          <p className="text-2xl text-gray-300 mb-6 font-light">
            {t('app.tagline')}
          </p>
          <p className="text-lg text-gray-400 mb-8">
            {t('common.selectRole')}
          </p>
        </div>

        {/* Language Switch */}
        <div className="flex justify-center mb-12">
          <LanguageSwitch variant="buttons" showFlags={true} />
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.key}
                className={`relative bg-gradient-to-br ${role.gradient} p-8 rounded-3xl shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 cursor-pointer group overflow-hidden`}
                onClick={() => onRoleSelect(role.key)}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -translate-y-16 translate-x-16"></div>
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full translate-y-12 -translate-x-12"></div>
                </div>
                
                <div className="relative z-10 text-center">
                  <div className="text-6xl mb-4">{role.emoji}</div>
                  <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-white/30 transition-colors backdrop-blur-sm">
                    <Icon size={40} className="text-white" />
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-4">
                    {t(`roles.${role.key}`)}
                  </h3>
                  <p className="text-white/90 text-base leading-relaxed mb-8 px-2">
                    {role.description}
                  </p>
                  <VoiceEnabledButton
                    onClick={() => onRoleSelect(role.key)}
                    variant="secondary"
                    size="lg"
                    className="w-full bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
                    voiceLabel={`${t('common.continueAs')} ${t(`roles.${role.key}`)}`}
                    icon={ArrowRight}
                  >
                    {t('common.continueAs')} {t(`roles.${role.key}`)}
                  </VoiceEnabledButton>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="text-center text-gray-400 text-sm space-y-2">
          <p className="flex items-center justify-center space-x-2">
            <span>🎤</span>
            <span>Voice-first technology for rural healthcare</span>
          </p>
          <p className="flex items-center justify-center space-x-2">
            <span>🌐</span>
            <span>Available in 5 Indian languages</span>
          </p>
          <p className="flex items-center justify-center space-x-2">
            <span>📱</span>
            <span>Optimized for low-end smartphones</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;