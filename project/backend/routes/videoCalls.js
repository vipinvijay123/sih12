import express from 'express';
import { supabase } from '../server.js';

const router = express.Router();

// Get all video calls
router.get('/', async (req, res) => {
  try {
    const { doctorId, patientId, status } = req.query;

    let query = supabase
      .from('video_calls')
      .select(`
        *,
        patient:users!video_calls_patient_id_fkey(name, phone, email),
        doctor:users!video_calls_doctor_id_fkey(name, specialization, phone)
      `);

    if (doctorId) query = query.eq('doctor_id', doctorId);
    if (patientId) query = query.eq('patient_id', patientId);
    if (status) query = query.eq('status', status);

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch video calls', details: error.message });
  }
});

// Create new video call room
router.post('/', async (req, res) => {
  try {
    const { doctorId, patientId } = req.body;

    // Generate unique room ID
    const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const { data, error } = await supabase
      .from('video_calls')
      .insert([{
        doctor_id: doctorId,
        patient_id: patientId,
        room_id: roomId,
        status: 'pending',
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Video call room created successfully',
      videoCall: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create video call room', details: error.message });
  }
});

// Get video call by room ID
router.get('/room/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;
    const { data, error } = await supabase
      .from('video_calls')
      .select(`
        *,
        patient:users!video_calls_patient_id_fkey(name, phone, email),
        doctor:users!video_calls_doctor_id_fkey(name, specialization, phone)
      `)
      .eq('room_id', roomId)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch video call', details: error.message });
  }
});

// Update video call status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updateData = {
      status,
      updated_at: new Date().toISOString()
    };

    if (status === 'active') {
      updateData.started_at = new Date().toISOString();
    } else if (status === 'ended') {
      updateData.ended_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('video_calls')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Video call status updated successfully',
      videoCall: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update video call status', details: error.message });
  }
});

// Get video call statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const { data: calls, error } = await supabase
      .from('video_calls')
      .select('status, created_at, started_at, ended_at')
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()); // Last 30 days

    if (error) throw error;

    const total = calls.length;
    const active = calls.filter(c => c.status === 'active').length;
    const completed = calls.filter(c => c.status === 'ended').length;
    const pending = calls.filter(c => c.status === 'pending').length;

    // Calculate average call duration for completed calls
    const completedCalls = calls.filter(c => c.status === 'ended' && c.started_at && c.ended_at);
    const totalDuration = completedCalls.reduce((sum, call) => {
      const start = new Date(call.started_at).getTime();
      const end = new Date(call.ended_at).getTime();
      return sum + (end - start);
    }, 0);

    const averageDuration = completedCalls.length > 0 ? totalDuration / completedCalls.length : 0;

    res.json({
      total,
      active,
      completed,
      pending,
      averageDuration: Math.round(averageDuration / 1000 / 60), // in minutes
      activePercentage: total > 0 ? Math.round((active / total) * 100) : 0,
      completedPercentage: total > 0 ? Math.round((completed / total) * 100) : 0
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch video call statistics', details: error.message });
  }
});

// Get user's video calls (doctor or patient)
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { data, error } = await supabase
      .from('video_calls')
      .select(`
        *,
        patient:users!video_calls_patient_id_fkey(name, phone, email),
        doctor:users!video_calls_doctor_id_fkey(name, specialization, phone)
      `)
      .or(`doctor_id.eq.${userId},patient_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user video calls', details: error.message });
  }
});

// Join video call
router.post('/:id/join', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, userType } = req.body; // userType: 'doctor' or 'patient'

    const { data: call, error: fetchError } = await supabase
      .from('video_calls')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    // Verify user is part of this call
    if (userType === 'doctor' && call.doctor_id !== userId) {
      return res.status(403).json({ error: 'Unauthorized to join this call' });
    }

    if (userType === 'patient' && call.patient_id !== userId) {
      return res.status(403).json({ error: 'Unauthorized to join this call' });
    }

    // Update call status to active if it's pending
    if (call.status === 'pending') {
      const { data, error: updateError } = await supabase
        .from('video_calls')
        .update({
          status: 'active',
          started_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (updateError) throw updateError;

      res.json({
        message: 'Joined video call successfully',
        videoCall: data,
        roomId: data.room_id
      });
    } else {
      res.json({
        message: 'Joined video call successfully',
        videoCall: call,
        roomId: call.room_id
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to join video call', details: error.message });
  }
});

export default router;
