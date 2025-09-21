import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Save, X, Pill } from 'lucide-react';
import { Medicine, User } from '../types';
import { prescriptionService } from '../services/prescriptionService';
import VoiceEnabledButton from './VoiceEnabledButton';
import { speechService } from '../services/speechService';

interface PrescriptionWriterProps {
  onClose: () => void;
  doctor: User;
  patientId?: string;
  patientName?: string;
}

const PrescriptionWriter: React.FC<PrescriptionWriterProps> = ({ 
  onClose, 
  doctor, 
  patientId = 'patient_123',
  patientName = 'John Doe'
}) => {
  const { t, i18n } = useTranslation();
  const [medicines, setMedicines] = useState<Medicine[]>([
    {
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: ''
    }
  ]);
  const [generalInstructions, setGeneralInstructions] = useState('');
  const [saving, setSaving] = useState(false);

  const addMedicine = async () => {
    setMedicines([...medicines, {
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: ''
    }]);
    await speechService.speak('Added new medicine field', i18n.language);
  };

  const removeMedicine = async (index: number) => {
    if (medicines.length > 1) {
      setMedicines(medicines.filter((_, i) => i !== index));
      await speechService.speak('Removed medicine', i18n.language);
    }
  };

  const updateMedicine = (index: number, field: keyof Medicine, value: string) => {
    const updatedMedicines = medicines.map((medicine, i) => 
      i === index ? { ...medicine, [field]: value } : medicine
    );
    setMedicines(updatedMedicines);
  };

  const savePrescription = async () => {
    try {
      setSaving(true);
      
      // Validate medicines
      const validMedicines = medicines.filter(med => med.name.trim() !== '');
      if (validMedicines.length === 0) {
        await speechService.speak('Please add at least one medicine', i18n.language);
        return;
      }

      const prescriptionData = {
        patient_id: patientId,
        doctor_id: doctor.id,
        medicines: validMedicines,
        instructions: generalInstructions
      };

      await prescriptionService.createPrescription(prescriptionData);
      await speechService.speak('Prescription saved successfully', i18n.language);
      
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Error saving prescription:', error);
      await speechService.speak('Error saving prescription', i18n.language);
    } finally {
      setSaving(false);
    }
  };

  const commonMedicines = [
    'Paracetamol 500mg',
    'Amoxicillin 250mg',
    'Ibuprofen 400mg',
    'Omeprazole 20mg',
    'Metformin 500mg',
    'Aspirin 75mg',
    'Cetirizine 10mg',
    'Vitamin D3 1000IU'
  ];

  const commonFrequencies = [
    'Once daily',
    'Twice daily',
    'Three times daily',
    'Four times daily',
    'Every 6 hours',
    'Every 8 hours',
    'As needed'
  ];

  const commonDurations = [
    '3 days',
    '5 days',
    '7 days',
    '10 days',
    '14 days',
    '1 month',
    '3 months'
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-500 to-blue-500">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Pill size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                Write Prescription
              </h2>
              <p className="text-white/80 text-sm">
                Patient: {patientName}
              </p>
            </div>
          </div>
          <VoiceEnabledButton
            onClick={onClose}
            variant="secondary"
            size="sm"
            className="bg-white/20 hover:bg-white/30 text-white border-0"
            voiceLabel="Close prescription writer"
            icon={X}
          >
            <span className="sr-only">Close</span>
          </VoiceEnabledButton>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[calc(90vh-180px)] overflow-y-auto">
          {/* Patient Info */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 mb-6 border border-blue-200 dark:border-blue-700">
            <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Patient Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-blue-600 dark:text-blue-400">Name</p>
                <p className="font-medium text-blue-900 dark:text-blue-100">{patientName}</p>
              </div>
              <div>
                <p className="text-blue-600 dark:text-blue-400">Date</p>
                <p className="font-medium text-blue-900 dark:text-blue-100">
                  {new Date().toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Medicines */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Prescribed Medicines
              </h3>
              <VoiceEnabledButton
                onClick={addMedicine}
                variant="primary"
                size="sm"
                icon={Plus}
                voiceLabel="Add medicine"
              >
                Add Medicine
              </VoiceEnabledButton>
            </div>

            <div className="space-y-4">
              {medicines.map((medicine, index) => (
                <div key={index} className="bg-white dark:bg-gray-700 rounded-xl p-4 border border-gray-200 dark:border-gray-600">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      Medicine {index + 1}
                    </h4>
                    {medicines.length > 1 && (
                      <VoiceEnabledButton
                        onClick={() => removeMedicine(index)}
                        variant="danger"
                        size="sm"
                        icon={Trash2}
                        voiceLabel={`Remove medicine ${index + 1}`}
                      >
                        Remove
                      </VoiceEnabledButton>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Medicine Name *
                      </label>
                      <input
                        type="text"
                        value={medicine.name}
                        onChange={(e) => updateMedicine(index, 'name', e.target.value)}
                        placeholder="Enter medicine name"
                        list={`medicines-${index}`}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white min-h-[44px]"
                      />
                      <datalist id={`medicines-${index}`}>
                        {commonMedicines.map((med, i) => (
                          <option key={i} value={med} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Dosage *
                      </label>
                      <input
                        type="text"
                        value={medicine.dosage}
                        onChange={(e) => updateMedicine(index, 'dosage', e.target.value)}
                        placeholder="e.g., 500mg, 1 tablet"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white min-h-[44px]"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Frequency *
                      </label>
                      <input
                        type="text"
                        value={medicine.frequency}
                        onChange={(e) => updateMedicine(index, 'frequency', e.target.value)}
                        placeholder="e.g., Twice daily"
                        list={`frequency-${index}`}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white min-h-[44px]"
                      />
                      <datalist id={`frequency-${index}`}>
                        {commonFrequencies.map((freq, i) => (
                          <option key={i} value={freq} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Duration *
                      </label>
                      <input
                        type="text"
                        value={medicine.duration}
                        onChange={(e) => updateMedicine(index, 'duration', e.target.value)}
                        placeholder="e.g., 7 days"
                        list={`duration-${index}`}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white min-h-[44px]"
                      />
                      <datalist id={`duration-${index}`}>
                        {commonDurations.map((dur, i) => (
                          <option key={i} value={dur} />
                        ))}
                      </datalist>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Special Instructions
                    </label>
                    <textarea
                      value={medicine.instructions}
                      onChange={(e) => updateMedicine(index, 'instructions', e.target.value)}
                      placeholder="e.g., Take after meals, Avoid alcohol"
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white resize-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* General Instructions */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              General Instructions
            </label>
            <textarea
              value={generalInstructions}
              onChange={(e) => setGeneralInstructions(e.target.value)}
              placeholder="General advice for the patient..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-4 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <VoiceEnabledButton
            onClick={onClose}
            variant="secondary"
            voiceLabel="Cancel prescription"
          >
            Cancel
          </VoiceEnabledButton>
          <VoiceEnabledButton
            onClick={savePrescription}
            variant="primary"
            icon={Save}
            voiceLabel="Save prescription"
            loading={saving}
            disabled={saving}
          >
            Save Prescription
          </VoiceEnabledButton>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionWriter;