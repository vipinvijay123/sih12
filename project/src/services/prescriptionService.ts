import { supabase } from './supabase';
import { Prescription, Medicine } from '../types';

class PrescriptionService {
  // Create new prescription
  async createPrescription(prescriptionData: {
    patient_id: string;
    doctor_id: string;
    medicines: Medicine[];
    instructions: string;
  }): Promise<Prescription> {
    try {
      const { data, error } = await supabase
        .from('prescriptions')
        .insert([{
          ...prescriptionData,
          status: 'pending',
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating prescription:', error);
      throw error;
    }
  }

  // Get prescriptions for patient
  async getPatientPrescriptions(patientId: string): Promise<Prescription[]> {
    try {
      const { data, error } = await supabase
        .from('prescriptions')
        .select(`
          *,
          doctor:doctors(name, specialization),
          patient:patients(name, phone)
        `)
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching patient prescriptions:', error);
      return [];
    }
  }

  // Get prescriptions for doctor
  async getDoctorPrescriptions(doctorId: string): Promise<Prescription[]> {
    try {
      const { data, error } = await supabase
        .from('prescriptions')
        .select(`
          *,
          patient:patients(name, phone, age)
        `)
        .eq('doctor_id', doctorId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching doctor prescriptions:', error);
      return [];
    }
  }

  // Update prescription status
  async updatePrescriptionStatus(prescriptionId: string, status: Prescription['status']): Promise<void> {
    try {
      const { error } = await supabase
        .from('prescriptions')
        .update({ status })
        .eq('id', prescriptionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating prescription status:', error);
      throw error;
    }
  }

  // Verify prescription (for pharmacist)
  async verifyPrescription(prescriptionId: string, pharmacistId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('prescriptions')
        .update({ 
          status: 'dispensed',
          verified_by: pharmacistId,
          verified_at: new Date().toISOString()
        })
        .eq('id', prescriptionId);

      if (error) throw error;
    } catch (error) {
      console.error('Error verifying prescription:', error);
      throw error;
    }
  }
}

export const prescriptionService = new PrescriptionService();