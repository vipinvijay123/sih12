import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Calendar, User, Pill, X, Download, Printer as Print } from 'lucide-react';
import { Prescription, User as UserType } from '../types';
import { prescriptionService } from '../services/prescriptionService';
import VoiceEnabledButton from './VoiceEnabledButton';
import { speechService } from '../services/speechService';

interface PrescriptionViewProps {
  onClose: () => void;
  user: UserType;
}

const PrescriptionView: React.FC<PrescriptionViewProps> = ({ onClose, user }) => {
  const { t, i18n } = useTranslation();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);

  useEffect(() => {
    loadPrescriptions();
  }, [user]);

  const loadPrescriptions = async () => {
    try {
      setLoading(true);
      let data: Prescription[] = [];
      
      if (user.role === 'patient') {
        data = await prescriptionService.getPatientPrescriptions(user.id);
      } else if (user.role === 'doctor') {
        data = await prescriptionService.getDoctorPrescriptions(user.id);
      }
      
      setPrescriptions(data);
      
      // Voice announcement
      await speechService.speak(
        `Found ${data.length} prescriptions`, 
        i18n.language
      );
    } catch (error) {
      console.error('Error loading prescriptions:', error);
      await speechService.speak('Error loading prescriptions', i18n.language);
    } finally {
      setLoading(false);
    }
  };

  const handlePrescriptionSelect = async (prescription: Prescription) => {
    setSelectedPrescription(prescription);
    await speechService.speak(
      `Selected prescription from ${new Date(prescription.created_at).toLocaleDateString()}`,
      i18n.language
    );
  };

  const handleDownload = async (prescription: Prescription) => {
    // Generate PDF or download prescription
    console.log('Downloading prescription:', prescription.id);
    await speechService.speak('Downloading prescription', i18n.language);
  };

  const handlePrint = async (prescription: Prescription) => {
    window.print();
    await speechService.speak('Printing prescription', i18n.language);
  };

  const getStatusColor = (status: Prescription['status']) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'dispensed': 'bg-green-100 text-green-800 border-green-200',
      'completed': 'bg-blue-100 text-blue-800 border-blue-200'
    };
    return colors[status] || colors['pending'];
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-lg font-medium text-gray-900 dark:text-white">
              Loading prescriptions...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-500 to-purple-500">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <FileText size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                {t('patient.prescriptions')}
              </h2>
              <p className="text-white/80 text-sm">
                {user.role === 'patient' ? 'Your medical prescriptions' : 'Patient prescriptions'}
              </p>
            </div>
          </div>
          <VoiceEnabledButton
            onClick={onClose}
            variant="secondary"
            size="sm"
            className="bg-white/20 hover:bg-white/30 text-white border-0"
            voiceLabel="Close prescriptions"
            icon={X}
          >
            <span className="sr-only">Close</span>
          </VoiceEnabledButton>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Prescription List */}
          <div className="w-1/3 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Prescriptions ({prescriptions.length})
              </h3>
              
              {prescriptions.length === 0 ? (
                <div className="text-center py-8">
                  <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No prescriptions found
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {prescriptions.map((prescription) => (
                    <div
                      key={prescription.id}
                      onClick={() => handlePrescriptionSelect(prescription)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        selectedPrescription?.id === prescription.id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Calendar size={16} className="text-gray-500" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(prescription.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(prescription.status)}`}>
                          {prescription.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2 mb-2">
                        <User size={16} className="text-gray-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {user.role === 'patient' ? 'Dr. Smith' : 'John Doe'}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Pill size={16} className="text-gray-500" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {prescription.medicines?.length || 0} medicines
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Prescription Details */}
          <div className="flex-1 overflow-y-auto">
            {selectedPrescription ? (
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    Prescription Details
                  </h3>
                  <div className="flex space-x-2">
                    <VoiceEnabledButton
                      onClick={() => handleDownload(selectedPrescription)}
                      variant="secondary"
                      size="sm"
                      icon={Download}
                      voiceLabel="Download prescription"
                    >
                      Download
                    </VoiceEnabledButton>
                    <VoiceEnabledButton
                      onClick={() => handlePrint(selectedPrescription)}
                      variant="secondary"
                      size="sm"
                      icon={Print}
                      voiceLabel="Print prescription"
                    >
                      Print
                    </VoiceEnabledButton>
                  </div>
                </div>

                {/* Prescription Header */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Date</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {new Date(selectedPrescription.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(selectedPrescription.status)}`}>
                        {selectedPrescription.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {user.role === 'patient' ? 'Doctor' : 'Patient'}
                      </p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {user.role === 'patient' ? 'Dr. Smith' : 'John Doe'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Prescription ID</p>
                      <p className="font-mono text-sm text-gray-900 dark:text-white">
                        {selectedPrescription.id}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Medicines */}
                <div className="mb-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Prescribed Medicines
                  </h4>
                  <div className="space-y-3">
                    {selectedPrescription.medicines?.map((medicine, index) => (
                      <div key={index} className="bg-white dark:bg-gray-700 rounded-xl p-4 border border-gray-200 dark:border-gray-600">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h5 className="font-semibold text-gray-900 dark:text-white mb-1">
                              {medicine.name}
                            </h5>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                              <div>
                                <p className="text-gray-600 dark:text-gray-400">Dosage</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                  {medicine.dosage}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-600 dark:text-gray-400">Frequency</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                  {medicine.frequency}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-600 dark:text-gray-400">Duration</p>
                                <p className="font-medium text-gray-900 dark:text-white">
                                  {medicine.duration}
                                </p>
                              </div>
                            </div>
                            {medicine.instructions && (
                              <div className="mt-2">
                                <p className="text-gray-600 dark:text-gray-400 text-sm">Instructions</p>
                                <p className="text-gray-900 dark:text-white text-sm">
                                  {medicine.instructions}
                                </p>
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <Pill size={24} className="text-blue-500" />
                          </div>
                        </div>
                      </div>
                    )) || (
                      <p className="text-gray-500 dark:text-gray-400">No medicines prescribed</p>
                    )}
                  </div>
                </div>

                {/* Instructions */}
                {selectedPrescription.instructions && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Doctor's Instructions
                    </h4>
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-700">
                      <p className="text-gray-900 dark:text-white">
                        {selectedPrescription.instructions}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <FileText size={64} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-xl text-gray-500 dark:text-gray-400">
                    Select a prescription to view details
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionView;