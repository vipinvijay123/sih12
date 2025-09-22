import express from 'express';
import { supabase } from '../server.js';

const router = express.Router();

// Get all appointments with filtering
router.get('/', async (req, res) => {
  try {
    const { doctorId, patientId, status, date } = req.query;

    let query = supabase
      .from('appointments')
      .select(`
        *,
        patient:users!appointments_patient_id_fkey(name, phone, email),
        doctor:users!appointments_doctor_id_fkey(name, specialization, phone)
      `);

    if (doctorId) query = query.eq('doctor_id', doctorId);
    if (patientId) query = query.eq('patient_id', patientId);
    if (status) query = query.eq('status', status);
    if (date) query = query.eq('scheduled_time', date);

    const { data, error } = await query.order('scheduled_time', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch appointments', details: error.message });
  }
});

// Create new appointment
router.post('/', async (req, res) => {
  try {
    const { patientId, doctorId, scheduledTime, symptoms, consultationType, notes } = req.body;

    // Check if doctor is available at that time
    const { data: conflictingAppointments, error: conflictError } = await supabase
      .from('appointments')
      .select('id')
      .eq('doctor_id', doctorId)
      .eq('status', 'confirmed')
      .gte('scheduled_time', new Date(scheduledTime).toISOString())
      .lt('scheduled_time', new Date(new Date(scheduledTime).getTime() + 30 * 60 * 1000).toISOString()); // 30 minutes window

    if (conflictError) throw conflictError;

    if (conflictingAppointments && conflictingAppointments.length > 0) {
      return res.status(400).json({ error: 'Doctor is not available at this time' });
    }

    const { data, error } = await supabase
      .from('appointments')
      .insert([{
        patient_id: patientId,
        doctor_id: doctorId,
        scheduled_time: scheduledTime,
        symptoms,
        consultation_type: consultationType,
        notes,
        status: 'pending'
      }])
      .select()
      .single();

    if (error) throw error;

    // Send notification (you can integrate with notification service here)
    console.log(`New appointment created: ${data.id}`);

    res.status(201).json({
      message: 'Appointment created successfully',
      appointment: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create appointment', details: error.message });
  }
});

// Update appointment status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const { data, error } = await supabase
      .from('appointments')
      .update({
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Appointment status updated successfully',
      appointment: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update appointment status', details: error.message });
  }
});

// Get doctor's available slots
router.get('/doctor/:doctorId/availability', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    const startOfDay = new Date(date);
    startOfDay.setHours(9, 0, 0, 0); // Start at 9 AM

    const endOfDay = new Date(date);
    endOfDay.setHours(17, 0, 0, 0); // End at 5 PM

    // Get booked appointments for the day
    const { data: bookedAppointments, error } = await supabase
      .from('appointments')
      .select('scheduled_time')
      .eq('doctor_id', doctorId)
      .eq('status', 'confirmed')
      .gte('scheduled_time', startOfDay.toISOString())
      .lte('scheduled_time', endOfDay.toISOString());

    if (error) throw error;

    // Generate available slots (every 30 minutes)
    const availableSlots = [];
    const currentTime = new Date(startOfDay);

    while (currentTime < endOfDay) {
      const slotTime = new Date(currentTime);
      const isBooked = bookedAppointments?.some(apt =>
        new Date(apt.scheduled_time).getTime() === slotTime.getTime()
      );

      if (!isBooked) {
        availableSlots.push(slotTime.toISOString());
      }

      currentTime.setMinutes(currentTime.getMinutes() + 30);
    }

    res.json({ availableSlots });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch availability', details: error.message });
  }
});

// Cancel appointment
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Appointment cancelled successfully',
      appointment: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel appointment', details: error.message });
  }
});

export default router;
