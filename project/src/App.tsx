import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './i18n';
import Layout from './components/Layout';
import Auth from './components/Auth';
import RoleSelection from './components/RoleSelection';
import PatientDashboard from './components/dashboards/PatientDashboard';
import DoctorDashboard from './components/dashboards/DoctorDashboard';
import HealthWorkerDashboard from './components/dashboards/HealthWorkerDashboard';
import PharmacistDashboard from './components/dashboards/PharmacistDashboard';
import { User } from './types';
import { speechService } from './services/speechService';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<User['role'] | null>(null);
  const [loading, setLoading] = useState(true);
  const { i18n, t } = useTranslation();

  useEffect(() => {
    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then((registration) => {
            console.log('SW registered: ', registration);
          })
          .catch((registrationError) => {
            console.log('SW registration failed: ', registrationError);
          });
      });
    }

    // Check for existing user session
    const savedUser = localStorage.getItem('meditech_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        i18n.changeLanguage(userData.language);
        speechService.setLanguage(userData.language);
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem('meditech_user');
      }
    }
    
    // Initialize speech service with current language
    speechService.setLanguage(i18n.language);
    
    setLoading(false);
  }, [i18n]);

  // Update speech service when language changes
  useEffect(() => {
    speechService.setLanguage(i18n.language);
  }, [i18n.language]);

  const handleRoleSelect = async (role: User['role']) => {
    setSelectedRole(role);
    // Announce role selection
    await speechService.announceButtonPress(`Selected ${t(`roles.${role}`)}`, i18n.language);
  };

  const handleLogin = async (userData: User) => {
    setUser(userData);
    localStorage.setItem('meditech_user', JSON.stringify(userData));
    i18n.changeLanguage(userData.language);
    speechService.setLanguage(userData.language);
    
    // Welcome message
    await speechService.speak(`Welcome to ${t('app.name')}, ${userData.name}`, userData.language);
  };

  const handleLogout = async () => {
    if (user) {
      await speechService.speak('Goodbye! Stay healthy.', user.language);
    }
    setUser(null);
    setSelectedRole(null);
    localStorage.removeItem('meditech_user');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
          <h1 className="text-2xl font-bold text-white mb-2">{t('app.name')}</h1>
          <p className="text-white/80">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (!selectedRole) {
      return <RoleSelection onRoleSelect={handleRoleSelect} />;
    }
    return (
      <Auth 
        onLogin={handleLogin} 
        selectedRole={selectedRole}
        onBack={() => setSelectedRole(null)}
      />
    );
  }

  const renderDashboard = () => {
    const dashboardProps = { user, onLogout: handleLogout };
    
    switch (user.role) {
      case 'patient':
        return <PatientDashboard {...dashboardProps} />;
      case 'doctor':
        return <DoctorDashboard {...dashboardProps} />;
      case 'health_worker':
        return <HealthWorkerDashboard {...dashboardProps} />;
      case 'pharmacist':
        return <PharmacistDashboard {...dashboardProps} />;
      default:
        return <PatientDashboard {...dashboardProps} />;
    }
  };

  return (
    <Layout user={user} onLogout={handleLogout}>
      {renderDashboard()}
    </Layout>
  );
}

export default App;