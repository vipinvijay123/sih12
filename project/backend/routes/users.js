import express from 'express';
import { supabase } from '../server.js';

const router = express.Router();

// Get all users with filtering
router.get('/', async (req, res) => {
  try {
    const { role, search, verified } = req.query;

    let query = supabase
      .from('users')
      .select('*');

    if (role) query = query.eq('role', role);
    if (search) query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);
    if (verified !== undefined) query = query.eq('verified', verified === 'true');

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users', details: error.message });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user', details: error.message });
  }
});

// Update user profile
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, language, profileImage } = req.body;

    const { data, error } = await supabase
      .from('users')
      .update({
        name,
        phone,
        language,
        profile_image: profileImage,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'User profile updated successfully',
      user: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user profile', details: error.message });
  }
});

// Verify user (admin/doctor action)
router.put('/:id/verify', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('users')
      .update({
        verified: true,
        verified_at: new Date().toISOString(),
        verified_by: req.body.verifiedBy
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'User verified successfully',
      user: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify user', details: error.message });
  }
});

// Get user statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('role, verified, created_at');

    if (error) throw error;

    const total = users.length;
    const verified = users.filter(u => u.verified).length;
    const unverified = total - verified;

    // Role breakdown
    const roleStats = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});

    // Recent registrations (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentRegistrations = users.filter(u =>
      new Date(u.created_at) >= thirtyDaysAgo
    ).length;

    res.json({
      total,
      verified,
      unverified,
      verifiedPercentage: total > 0 ? Math.round((verified / total) * 100) : 0,
      roleBreakdown: roleStats,
      recentRegistrations,
      recentRegistrationsPercentage: total > 0 ? Math.round((recentRegistrations / total) * 100) : 0
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user statistics', details: error.message });
  }
});

// Get doctors list (for patients to choose from)
router.get('/role/doctor', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, specialization, phone, email, profile_image, verified')
      .eq('role', 'doctor')
      .eq('verified', true)
      .order('name');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch doctors', details: error.message });
  }
});

// Get pharmacists list
router.get('/role/pharmacist', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, phone, email, profile_image, verified')
      .eq('role', 'pharmacist')
      .eq('verified', true)
      .order('name');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pharmacists', details: error.message });
  }
});

// Update user medical profile (for patients)
router.put('/:id/medical-profile', async (req, res) => {
  try {
    const { id } = req.params;
    const { medicalHistory, allergies, currentMedications, emergencyContact } = req.body;

    const { data, error } = await supabase
      .from('users')
      .update({
        medical_history: medicalHistory,
        allergies,
        current_medications: currentMedications,
        emergency_contact: emergencyContact,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Medical profile updated successfully',
      user: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update medical profile', details: error.message });
  }
});

// Get user medical profile
router.get('/:id/medical-profile', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('users')
      .select('medical_history, allergies, current_medications, emergency_contact')
      .eq('id', id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch medical profile', details: error.message });
  }
});

export default router;
