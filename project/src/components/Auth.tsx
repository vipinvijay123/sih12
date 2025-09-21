import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, Eye, EyeOff, ArrowLeft, User, Stethoscope, Users, Pill } from 'lucide-react';
import { User as UserType } from '../types';
import VoiceEnabledButton from './VoiceEnabledButton';
import LanguageSwitch from './LanguageSwitch';

interface AuthProps {
  onLogin: (user: UserType) => void;
  selectedRole: UserType['role'];
  onBack?: () => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin, selectedRole, onBack }) => {
  const { t, i18n } = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    role: selectedRole,
    language: i18n.language as UserType['language']
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock authentication - in real app, this would call Supabase
      const mockUser: UserType = {
        id: Math.random().toString(36).substr(2, 9),
        email: formData.email,
        name: formData.name || `${t(`roles.${formData.role}`)} User`,
        role: formData.role,
        language: formData.language,
        created_at: new Date().toISOString(),
        verified: true
      };

      onLogin(mockUser);
    } catch (error) {
      console.error('Authentication error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const getRoleConfig = (role: UserType['role']) => {
    const configs = {
      patient: {
        gradient: 'from-blue-500 via-cyan-500 to-teal-500',
        icon: User,
        emoji: '🏥',
        title: 'Patient Portal'
      },
      doctor: {
        gradient: 'from-green-500 via-emerald-500 to-teal-500',
        icon: Stethoscope,
        emoji: '👨‍⚕️',
        title: 'Doctor Portal'
      },
      health_worker: {
        gradient: 'from-purple-500 via-violet-500 to-indigo-500',
        icon: Users,
        emoji: '👩‍⚕️',
        title: 'Health Worker Portal'
      },
      pharmacist: {
        gradient: 'from-orange-500 via-red-500 to-pink-500',
        icon: Pill,
        emoji: '💊',
        title: 'Pharmacist Portal'
      }
    };
    return configs[role];
  };

  const roleConfig = getRoleConfig(selectedRole);
  const RoleIcon = roleConfig.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20">
        {/* Header */}
        <div className="text-center mb-8">
          {onBack && (
            <VoiceEnabledButton
              onClick={onBack}
              variant="secondary"
              size="sm"
              className="absolute top-4 left-4 bg-white/10 hover:bg-white/20 text-white border-0"
              voiceLabel="Go back"
              icon={ArrowLeft}
            >
              <span className="sr-only">Back</span>
            </VoiceEnabledButton>
          )}
          
          <div className={`w-20 h-20 bg-gradient-to-br ${roleConfig.gradient} rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl`}>
            <RoleIcon size={40} className="text-white" />
          </div>
          
          <div className="text-4xl mb-2">{roleConfig.emoji}</div>
          
          <h1 className="text-3xl font-bold text-white mb-2">
            {t('app.name')}
          </h1>
          
          <h2 className="text-xl text-white/90 mb-2">
            {roleConfig.title}
          </h2>
          
          <div className="flex items-center justify-center space-x-2 mb-4">
            <span className="text-lg text-white/80">{t(`roles.${selectedRole}`)}</span>
          </div>
          
          <p className="text-white/60 text-sm">
            {isLogin ? 'Sign in to continue' : 'Create your account'}
          </p>
        </div>

        {/* Language Switch */}
        <div className="flex justify-center mb-8">
          <LanguageSwitch variant="dropdown" showFlags={true} />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                {t('auth.name')}
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent text-white placeholder-white/50 backdrop-blur-sm transition-all min-h-[48px]"
                required={!isLogin}
                placeholder="Enter your full name"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              {t('auth.email')}
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent text-white placeholder-white/50 backdrop-blur-sm transition-all min-h-[48px]"
              required
              placeholder="Enter your email"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                {t('auth.phone')}
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent text-white placeholder-white/50 backdrop-blur-sm transition-all min-h-[48px]"
                placeholder="+91 98765 43210"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              {t('auth.password')}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent text-white placeholder-white/50 backdrop-blur-sm transition-all min-h-[48px]"
                required
                placeholder="Enter your password"
              />
              <VoiceEnabledButton
                onClick={() => setShowPassword(!showPassword)}
                variant="secondary"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-transparent hover:bg-white/10 text-white/50 hover:text-white/80 border-0 p-2 min-h-[40px] w-10"
                voiceLabel={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </VoiceEnabledButton>
            </div>
          </div>

          <VoiceEnabledButton
            onClick={() => {}}
            className="w-full"
            variant="primary"
            size="lg"
            voiceLabel={isLogin ? t('auth.login') : t('auth.signup')}
            loading={loading}
            disabled={loading}
          >
            {isLogin ? t('auth.login') : t('auth.signup')}
          </VoiceEnabledButton>
        </form>

        {/* Switch Auth Mode */}
        <div className="mt-8 text-center">
          <VoiceEnabledButton
            onClick={() => setIsLogin(!isLogin)}
            variant="secondary"
            className="bg-transparent hover:bg-white/10 text-white/80 hover:text-white border-0"
            voiceLabel={isLogin ? "Switch to sign up" : "Switch to login"}
          >
            {isLogin 
              ? "Don't have an account? Sign up" 
              : "Already have an account? Login"
            }
          </VoiceEnabledButton>
        </div>

        {/* Demo Credentials */}
        <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10">
          <p className="text-white/60 text-xs text-center mb-2">Demo Credentials:</p>
          <p className="text-white/80 text-xs text-center">Email: demo@meditech.com</p>
          <p className="text-white/80 text-xs text-center">Password: demo123</p>
        </div>
      </div>
    </div>
  );
};

export default Auth;