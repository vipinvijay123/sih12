import React from 'react';
import { useTranslation } from 'react-i18next';
import { Users, Video, PenTool, FileBarChart, Calendar, MessageSquare, Pill } from 'lucide-react';
import DashboardCard from '../DashboardCard';
import PrescriptionWriter from '../PrescriptionWriter';
import VideoCallInterface from '../VideoCallInterface';
import PrescriptionView from '../PrescriptionView';
import { User } from '../../types';

interface DoctorDashboardProps {
  user: User;
  onLogout?: () => void;
}

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ user }) => {

  const { t } = useTranslation();
  const [showPrescriptionWriter, setShowPrescriptionWriter] = React.useState(false);
  const [showVideoCall, setShowVideoCall] = React.useState(false);
  const [showPrescriptions, setShowPrescriptions] = React.useState(false);

  const handlePatientQueue = () => {
    console.log('Viewing patient queue...');
  };

  const handleConsultations = () => {
    console.log('Starting video consultation...');
    setShowVideoCall(true);
  };

  const handlePrescriptions = () => {
    console.log('Writing prescriptions...');
    setShowPrescriptionWriter(true);
  };

  const handleReports = () => {
    console.log('Viewing medical reports...');
  };

  const handleAppointments = () => {
    console.log('Managing appointments...');
  };

  const handleMessages = () => {
    console.log('Checking messages...');
    setShowPrescriptions(true);
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {t('doctor.dashboard')}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage patients and provide quality healthcare
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardCard
          title={t('doctor.patientQueue')}
          description="View waiting patients"
          icon={Users}
          onClick={handlePatientQueue}
          color="blue"
        />

        <DashboardCard
          title={t('doctor.consultations')}
          description="Start video consultations"
          icon={Video}
          onClick={handleConsultations}
          color="green"
        />

        <DashboardCard
          title={t('doctor.prescriptions')}
          description="Write and manage prescriptions"
          icon={PenTool}
          onClick={handlePrescriptions}
          color="purple"
        />

        <DashboardCard
          title={t('doctor.reports')}
          description="Medical reports and analytics"
          icon={FileBarChart}
          onClick={handleReports}
          color="teal"
        />

        <DashboardCard
          title="Appointments"
          description="Schedule and manage appointments"
          icon={Calendar}
          onClick={handleAppointments}
          color="orange"
        />

        <DashboardCard
          title="Patient Messages"
          description="Communication with patients"
          icon={MessageSquare}
          onClick={handleMessages}
          color="red"
        />

        <DashboardCard
          title="My Prescriptions"
          description="View all written prescriptions"
          icon={Pill}
          onClick={() => setShowPrescriptions(true)}
          color="purple"
        />
      </div>

      {showPrescriptionWriter && (
        <PrescriptionWriter 
          onClose={() => setShowPrescriptionWriter(false)} 
          doctor={user}
          patientId="patient_123"
          patientName="John Doe"
        />
      )}

      {showVideoCall && (
        <VideoCallInterface 
          onClose={() => setShowVideoCall(false)} 
          user={user}
          targetUserId="patient_123"
          targetUserName="John Doe"
        />
      )}

      {showPrescriptions && (
        <PrescriptionView 
          onClose={() => setShowPrescriptions(false)} 
          user={user}
        />
      )}
    </div>
  );
};

export default DoctorDashboard;