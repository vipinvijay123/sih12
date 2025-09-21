import React from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus, ClipboardList, AlertTriangle, BarChart, Phone, MapPin } from 'lucide-react';
import DashboardCard from '../DashboardCard';

const HealthWorkerDashboard: React.FC = () => {
  const { t } = useTranslation();

  const handleRegisterPatient = () => {
    console.log('Registering new patient...');
  };

  const handleManageQueue = () => {
    console.log('Managing patient queue...');
  };

  const handleEmergency = () => {
    console.log('Emergency response...');
  };

  const handleReports = () => {
    console.log('Viewing health reports...');
  };

  const handleIVRSystem = () => {
    console.log('Managing IVR calls...');
  };

  const handleCommunityHealth = () => {
    console.log('Community health mapping...');
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {t('healthWorker.dashboard')}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Support community healthcare delivery
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardCard
          title={t('healthWorker.registerPatient')}
          description="Register new patients in the system"
          icon={UserPlus}
          onClick={handleRegisterPatient}
          color="blue"
        />

        <DashboardCard
          title={t('healthWorker.manageQueue')}
          description="Organize patient consultations"
          icon={ClipboardList}
          onClick={handleManageQueue}
          color="green"
        />

        <DashboardCard
          title={t('healthWorker.emergency')}
          description="Handle medical emergencies"
          icon={AlertTriangle}
          onClick={handleEmergency}
          color="red"
        />

        <DashboardCard
          title={t('healthWorker.reports')}
          description="Community health analytics"
          icon={BarChart}
          onClick={handleReports}
          color="purple"
        />

        <DashboardCard
          title="IVR System"
          description="Manage automated call system"
          icon={Phone}
          onClick={handleIVRSystem}
          color="teal"
        />

        <DashboardCard
          title="Community Mapping"
          description="Track health indicators by area"
          icon={MapPin}
          onClick={handleCommunityHealth}
          color="orange"
        />
      </div>
    </div>
  );
};

export default HealthWorkerDashboard;