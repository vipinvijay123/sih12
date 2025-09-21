import React from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, Menu, Bell, LogOut, User as UserIcon } from 'lucide-react';
import LanguageSwitch from './LanguageSwitch';
import VoiceButton from './VoiceButton';
import VoiceEnabledButton from './VoiceEnabledButton';
import { User } from '../types';

interface HeaderProps {
  onMenuToggle?: () => void;
  showMenu?: boolean;
  user?: User;
  onLogout?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuToggle, showMenu = true, user, onLogout }) => {
  const { t } = useTranslation();

  const getRoleColor = (role?: User['role']) => {
    const colors = {
      patient: 'from-blue-500 to-cyan-500',
      doctor: 'from-green-500 to-emerald-500',
      health_worker: 'from-purple-500 to-violet-500',
      pharmacist: 'from-orange-500 to-red-500'
    };
    return colors[role || 'patient'];
  };

  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl shadow-lg border-b border-gray-200/50 dark:border-gray-700/50 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and App Name */}
          <div className="flex items-center space-x-4">
            {showMenu && (
              <VoiceEnabledButton
                onClick={onMenuToggle || (() => {})}
                variant="secondary"
                size="sm"
                className="lg:hidden bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 border-0"
                voiceLabel="Open menu"
                icon={Menu}
              >
                <span className="sr-only">Menu</span>
              </VoiceEnabledButton>
            )}
            
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 bg-gradient-to-br ${getRoleColor(user?.role)} rounded-xl flex items-center justify-center shadow-lg`}>
                <Heart size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  {t('app.name')}
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
                  {t('app.tagline')}
                </p>
              </div>
            </div>
          </div>

          {/* User Info and Controls */}
          <div className="flex items-center space-x-3">
            {/* User Info */}
            {user && (
              <div className="hidden md:flex items-center space-x-3 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl">
                <div className={`w-8 h-8 bg-gradient-to-br ${getRoleColor(user.role)} rounded-lg flex items-center justify-center`}>
                  <UserIcon size={16} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {t(`roles.${user.role}`)}
                  </p>
                </div>
              </div>
            )}

            {/* Voice Button */}
            <VoiceButton size="sm" variant="secondary" />
            
            {/* Notifications */}
            <VoiceEnabledButton
              onClick={() => console.log('Notifications')}
              variant="secondary"
              size="sm"
              className="bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 border-0"
              voiceLabel="Notifications"
              icon={Bell}
            >
              <span className="sr-only">Notifications</span>
            </VoiceEnabledButton>
            
            {/* Language Switch */}
            <LanguageSwitch variant="dropdown" showFlags={true} />
            
            {/* Logout */}
            {user && onLogout && (
              <VoiceEnabledButton
                onClick={onLogout}
                variant="danger"
                size="sm"
                className="bg-transparent hover:bg-red-100 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 border-0"
                voiceLabel="Logout"
                icon={LogOut}
              >
                <span className="sr-only">Logout</span>
              </VoiceEnabledButton>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;