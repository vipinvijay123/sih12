import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Bot, FileText, Pill, AlertCircle, Phone, Heart, Activity, Video, Hash } from 'lucide-react';
import DashboardCard from '../DashboardCard';
import AIChat from '../AIChat';
import IVRInterface from '../IVRInterface';
import VideoCallInterface from '../VideoCallInterface';
import PrescriptionView from '../PrescriptionView';
import USSDInterface from '../USSDInterface';
import { VoiceCommand, User } from '../../types';
import VoiceEnabledButton from '../VoiceEnabledButton';

interface PatientDashboardProps {
  user?: User;
  onLogout?: () => void;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({ user }) => {
  const { t } = useTranslation();
  const [showAIChat, setShowAIChat] = React.useState(false);
  const [showIVR, setShowIVR] = React.useState(false);
  const [showVideoCall, setShowVideoCall] = React.useState(false);
  const [showPrescriptions, setShowPrescriptions] = React.useState(false);
  const [showUSSD, setShowUSSD] = React.useState(false);

  const [selectedMedicine, setSelectedMedicine] = React.useState(null);
  const [buyMedicine, setBuyMedicine] = React.useState(false);
  const [medicines, setMedicines] = React.useState([]);

  const voiceCommands: VoiceCommand[] = [
<<<<<<< REPLACE
  const [selectedMedicine, setSelectedMedicine] = React.useState(null);
  const [buyMedicine, setBuyMedicine] = React.useState(false);
  const [medicines, setMedicines] = React.useState([]);

  const voiceCommands: VoiceCommand[] = [
    {
      command: t('patient.bookAppointment'),
      action: () => handleBookAppointment(),
      languages: ['en', 'hi', 'ta', 'ml', 'pa']
    },
    {
      command: t('patient.aiChatbot'),
      action: () => handleAIChatbot(),
      languages: ['en', 'hi', 'ta', 'ml', 'pa']
    },
    {
      command: t('patient.medicalHistory'),
      action: () => handleMedicalHistory(),
      languages: ['en', 'hi', 'ta', 'ml', 'pa']
    },
    {
      command: t('patient.prescriptions'),
      action: () => handlePrescriptions(),
      languages: ['en', 'hi', 'ta', 'ml', 'pa']
    },
    {
      command: t('patient.emergency'),
      action: () => handleEmergency(),
      languages: ['en', 'hi', 'ta', 'ml', 'pa']
    }
  ];

  const handleBookAppointment = () => {
    console.log('Booking appointment...');
    setShowIVR(true);
  };

  const handleAIChatbot = () => {
    console.log('Opening AI chatbot...');
    setShowAIChat(true);
  };

  const handleMedicalHistory = () => {
    console.log('Viewing medical history...');
    // Navigate to medical history
  };

  const handlePrescriptions = () => {
    console.log('Viewing prescriptions...');
    setShowPrescriptions(true);
  };

  const handleEmergency = () => {
    console.log('Emergency call...');
    setShowIVR(true);
  };

  const handleVideoCall = () => {
    console.log('Starting video call...');
    setShowVideoCall(true);
  };

  const handleUSSD = () => {
    console.log('Opening USSD interface...');
    setShowUSSD(true);
  };

  return (
    <>
      <div className="p-6 max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl">
            <Heart size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome, {user?.name || 'Patient'}! 👋
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
            {t('patient.dashboard')}
          </p>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-4 border border-blue-200 dark:border-blue-700">
            <p className="text-blue-800 dark:text-blue-200 font-medium">
              🎤 {t('voice.voiceHelp')}
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <Calendar size={20} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">3</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Appointments</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <Pill size={20} className="text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">2</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Prescriptions</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                <FileText size={20} className="text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">5</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Reports</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                <Activity size={20} className="text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">98</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Health Score</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Dashboard Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <DashboardCard
            title={t('patient.bookAppointment')}
            description="Schedule consultation with doctors via voice call"
            icon={Calendar}
            onClick={handleBookAppointment}
            color="blue"
            voiceCommands={[voiceCommands[0]]}
          />

          <DashboardCard
            title={t('patient.aiChatbot')}
            description="Get instant health advice from AI assistant"
            icon={Bot}
            onClick={handleAIChatbot}
            color="purple"
            voiceCommands={[voiceCommands[1]]}
          />

          <DashboardCard
            title={t('patient.medicalHistory')}
            description="View your complete medical records"
            icon={FileText}
            onClick={handleMedicalHistory}
            color="green"
            voiceCommands={[voiceCommands[2]]}
          />

          <DashboardCard
            title={t('patient.prescriptions')}
            description="Manage your medications and dosages"
            icon={Pill}
            onClick={handlePrescriptions}
            color="teal"
            voiceCommands={[voiceCommands[3]]}
          />

          <DashboardCard
            title={t('patient.emergency')}
            description="Emergency medical assistance - 24/7"
            icon={AlertCircle}
            onClick={handleEmergency}
            color="red"
            voiceCommands={[voiceCommands[4]]}
          />

          <DashboardCard
            title="Video Consultation"
            description="Connect with doctors via video call"
            icon={Video}
            onClick={handleVideoCall}
            color="orange"
          />

          <DashboardCard
            title="USSD Service"
            description="Access services via USSD codes (*123#)"
            icon={Hash}
            onClick={handleUSSD}
            color="red"
          />
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-xl border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            🚀 Quick Actions
          </h2>
          <div className="flex flex-wrap gap-3">
            <VoiceEnabledButton
              onClick={() => setShowAIChat(true)}
              variant="primary"
              size="sm"
              voiceLabel="Ask AI about symptoms"
            >
              🤒 Ask AI about symptoms
            </VoiceEnabledButton>
            
            <VoiceEnabledButton
              onClick={() => setShowIVR(true)}
              variant="success"
              size="sm"
              voiceLabel="Book urgent appointment"
            >
              ⚡ Book urgent appointment
            </VoiceEnabledButton>
            
            <VoiceEnabledButton
              onClick={() => setShowVideoCall(true)}
              variant="info"
              size="sm"
              voiceLabel="Start video call"
            >
              📹 Video call doctor
            </VoiceEnabledButton>
            
            <VoiceEnabledButton
              onClick={() => console.log('View test results')}
              variant="info"
              size="sm"
              voiceLabel="View latest test results"
            >
              📊 View test results
            </VoiceEnabledButton>
            
            <VoiceEnabledButton
              onClick={() => setShowUSSD(true)}
              variant="warning"
              size="sm"
              voiceLabel="Open USSD service"
            >
              📞 USSD Service
            </VoiceEnabledButton>
            
            <VoiceEnabledButton
              onClick={() => console.log('Medicine reminder')}
              variant="warning"
              size="sm"
              voiceLabel="Set medicine reminder"
            >
              ⏰ Medicine reminder
            </VoiceEnabledButton>
          </div>
        </div>
      </div>

      {showAIChat && (
        <AIChat onClose={() => setShowAIChat(false)} user={user} />
      )}

      {showIVR && (
        <IVRInterface onClose={() => setShowIVR(false)} />
      )}

      {showVideoCall && (
        <VideoCallInterface 
          onClose={() => setShowVideoCall(false)} 
          user={user!}
          targetUserId="doctor_123"
          targetUserName="Dr. Smith"
        />
      )}

      {showPrescriptions && (
        <PrescriptionView 
          onClose={() => setShowPrescriptions(false)} 
          user={user!}
        />
      )}

      {showUSSD && (
        <USSDInterface onClose={() => setShowUSSD(false)} />
      )}
    </>
  );
};

export default PatientDashboard;