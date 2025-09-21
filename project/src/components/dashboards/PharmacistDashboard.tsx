import React from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle, Package, Truck, Bell, BarChart3, Clock } from 'lucide-react';
import DashboardCard from '../DashboardCard';

const PharmacistDashboard: React.FC = () => {
  const { t } = useTranslation();

  const handleVerifyPrescription = () => {
    console.log('Verifying prescriptions...');
  };

  const handleInventory = () => {
    console.log('Managing inventory...');
  };

  const handleDispensing = () => {
    console.log('Medicine dispensing...');
  };

  const handleNotifications = () => {
    console.log('Patient notifications...');
  };

  const handleReports = () => {
    console.log('Pharmacy reports...');
  };

  const handlePendingOrders = () => {
    console.log('Managing pending orders...');
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {t('pharmacist.dashboard')}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage prescriptions and medicine inventory
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardCard
          title={t('pharmacist.verifyPrescription')}
          description="Verify digital prescriptions"
          icon={CheckCircle}
          onClick={handleVerifyPrescription}
          color="blue"
        />

        <DashboardCard
          title={t('pharmacist.inventory')}
          description="Medicine stock management"
          icon={Package}
          onClick={handleInventory}
          color="green"
        />

        <DashboardCard
          title={t('pharmacist.dispensing')}
          description="Medicine dispensing workflow"
          icon={Truck}
          onClick={handleDispensing}
          color="purple"
        />

        <DashboardCard
          title={t('pharmacist.notifications')}
          description="Patient pickup notifications"
          icon={Bell}
          onClick={handleNotifications}
          color="orange"
        />

        <DashboardCard
          title="Analytics"
          description="Sales and prescription analytics"
          icon={BarChart3}
          onClick={handleReports}
          color="teal"
        />

        <DashboardCard
          title="Pending Orders"
          description="Track pending medicine orders"
          icon={Clock}
          onClick={handlePendingOrders}
          color="red"
        />
      </div>
    </div>
  );
};

export default PharmacistDashboard;