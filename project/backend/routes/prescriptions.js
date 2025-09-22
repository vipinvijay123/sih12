import express from 'express';
import { supabase } from '../server.js';

const router = express.Router();

// Get all prescriptions with filtering
router.get('/', async (req, res) => {
  try {
    const { doctorId, patientId, status, pharmacistId } = req.query;

    let query = supabase
      .from('prescriptions')
      .select(`
        *,
        patient:users!prescriptions_patient_id_fkey(name, phone, email),
        doctor:users!prescriptions_doctor_id_fkey(name, specialization, phone)
      `);

    if (doctorId) query = query.eq('doctor_id', doctorId);
    if (patientId) query = query.eq('patient_id', patientId);
    if (status) query = query.eq('status', status);
    if (pharmacistId) query = query.eq('verified_by', pharmacistId);

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch prescriptions', details: error.message });
  }
});

// Create new prescription
router.post('/', async (req, res) => {
  try {
    const { patientId, doctorId, medicines, instructions } = req.body;

    const { data, error } = await supabase
      .from('prescriptions')
      .insert([{
        patient_id: patientId,
        doctor_id: doctorId,
        medicines,
        instructions,
        status: 'pending',
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Prescription created successfully',
      prescription: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create prescription', details: error.message });
  }
});

// Get prescription by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('prescriptions')
      .select(`
        *,
        patient:users!prescriptions_patient_id_fkey(name, phone, email),
        doctor:users!prescriptions_doctor_id_fkey(name, specialization, phone)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch prescription', details: error.message });
  }
});

// Update prescription status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, pharmacistId } = req.body;

    const updateData = {
      status,
      updated_at: new Date().toISOString()
    };

    if (status === 'dispensed' && pharmacistId) {
      updateData.verified_by = pharmacistId;
      updateData.verified_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('prescriptions')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Prescription status updated successfully',
      prescription: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update prescription status', details: error.message });
  }
});

// Get prescriptions for patient
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const { data, error } = await supabase
      .from('prescriptions')
      .select(`
        *,
        doctor:users!prescriptions_doctor_id_fkey(name, specialization, phone)
      `)
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch patient prescriptions', details: error.message });
  }
});

// Get prescriptions for doctor
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { data, error } = await supabase
      .from('prescriptions')
      .select(`
        *,
        patient:users!prescriptions_patient_id_fkey(name, phone, email)
      `)
      .eq('doctor_id', doctorId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch doctor prescriptions', details: error.message });
  }
});

// Verify prescription (pharmacist action)
router.post('/:id/verify', async (req, res) => {
  try {
    const { id } = req.params;
    const { pharmacistId, notes } = req.body;

    const { data, error } = await supabase
      .from('prescriptions')
      .update({
        status: 'dispensed',
        verified_by: pharmacistId,
        verified_at: new Date().toISOString(),
        pharmacist_notes: notes
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Prescription verified successfully',
      prescription: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify prescription', details: error.message });
  }
});

// Get prescription statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const { data: stats, error } = await supabase
      .from('prescriptions')
      .select('status, created_at')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()); // Last 30 days

    if (error) throw error;

    const total = stats.length;
    const pending = stats.filter(p => p.status === 'pending').length;
    const dispensed = stats.filter(p => p.status === 'dispensed').length;
    const completed = stats.filter(p => p.status === 'completed').length;

    res.json({
      total,
      pending,
      dispensed,
      completed,
      pendingPercentage: total > 0 ? Math.round((pending / total) * 100) : 0,
      dispensedPercentage: total > 0 ? Math.round((dispensed / total) * 100) : 0,
      completedPercentage: total > 0 ? Math.round((completed / total) * 100) : 0
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch prescription statistics', details: error.message });
  }
});

export default router;
