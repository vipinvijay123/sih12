import express from 'express';
import { supabase } from '../server.js';

const router = express.Router();

// Get all medicines with pagination and search
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', category } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('medicines')
      .select('*', { count: 'exact' })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error, count } = await query.order('name');

    if (error) throw error;

    res.json({
      medicines: data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch medicines', details: error.message });
  }
});

// Get medicine by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('medicines')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch medicine', details: error.message });
  }
});

// Purchase medicine (for patients)
router.post('/purchase', async (req, res) => {
  try {
    const { patientId, medicineId, quantity, prescriptionId } = req.body;

    // Check if medicine exists and has sufficient stock
    const { data: medicine, error: medicineError } = await supabase
      .from('medicines')
      .select('*')
      .eq('id', medicineId)
      .single();

    if (medicineError) throw medicineError;

    if (medicine.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    // Create purchase record
    const { data: purchase, error: purchaseError } = await supabase
      .from('medicine_purchases')
      .insert([{
        patient_id: patientId,
        medicine_id: medicineId,
        quantity,
        total_amount: medicine.price * quantity,
        prescription_id: prescriptionId,
        status: 'completed',
        purchased_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (purchaseError) throw purchaseError;

    // Update medicine stock
    const { error: stockError } = await supabase
      .from('medicines')
      .update({ stock: medicine.stock - quantity })
      .eq('id', medicineId);

    if (stockError) throw stockError;

    res.json({
      message: 'Medicine purchased successfully',
      purchase,
      remainingStock: medicine.stock - quantity
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to purchase medicine', details: error.message });
  }
});

// Get patient's purchase history
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const { data, error } = await supabase
      .from('medicine_purchases')
      .select(`
        *,
        medicine:medicines(name, price, category)
      `)
      .eq('patient_id', patientId)
      .order('purchased_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch purchase history', details: error.message });
  }
});

// Search medicines by name or category
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { data, error } = await supabase
      .from('medicines')
      .select('*')
      .or(`name.ilike.%${query}%,category.ilike.%${query}%`)
      .limit(10);

    if (error) throw error;
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search medicines', details: error.message });
  }
});

export default router;
