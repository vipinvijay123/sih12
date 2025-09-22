import express from 'express';
import { supabase } from '../server.js';

const router = express.Router();

// Get all inventory items
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', category, lowStock } = req.query;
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

    if (lowStock === 'true') {
      query = query.lt('stock', 'reorder_level');
    }

    const { data, error, count } = await query.order('name');

    if (error) throw error;

    res.json({
      inventory: data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inventory', details: error.message });
  }
});

// Add new medicine to inventory
router.post('/', async (req, res) => {
  try {
    const { name, category, price, stock, reorderLevel, description, manufacturer } = req.body;

    const { data, error } = await supabase
      .from('medicines')
      .insert([{
        name,
        category,
        price,
        stock,
        reorder_level: reorderLevel,
        description,
        manufacturer,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      message: 'Medicine added to inventory successfully',
      medicine: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add medicine to inventory', details: error.message });
  }
});

// Update medicine stock
router.put('/:id/stock', async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, operation } = req.body; // operation: 'add', 'subtract', 'set'

    // Get current medicine
    const { data: medicine, error: fetchError } = await supabase
      .from('medicines')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) throw fetchError;

    let newStock;
    switch (operation) {
      case 'add':
        newStock = medicine.stock + quantity;
        break;
      case 'subtract':
        newStock = Math.max(0, medicine.stock - quantity);
        break;
      case 'set':
        newStock = quantity;
        break;
      default:
        return res.status(400).json({ error: 'Invalid operation' });
    }

    const { data, error } = await supabase
      .from('medicines')
      .update({
        stock: newStock,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // Log stock movement
    await supabase
      .from('inventory_movements')
      .insert([{
        medicine_id: id,
        operation,
        quantity,
        previous_stock: medicine.stock,
        new_stock: newStock,
        reason: req.body.reason || 'Manual update',
        performed_by: req.body.performedBy,
        created_at: new Date().toISOString()
      }]);

    res.json({
      message: 'Stock updated successfully',
      medicine: data,
      stockChange: {
        previous: medicine.stock,
        new: newStock,
        difference: newStock - medicine.stock
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update stock', details: error.message });
  }
});

// Get low stock alerts
router.get('/alerts/low-stock', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('medicines')
      .select('*')
      .lt('stock', 'reorder_level')
      .order('stock', { ascending: true });

    if (error) throw error;

    res.json({
      lowStockItems: data,
      count: data.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch low stock alerts', details: error.message });
  }
});

// Get inventory statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const { data: medicines, error } = await supabase
      .from('medicines')
      .select('stock, reorder_level, price, category');

    if (error) throw error;

    const totalItems = medicines.length;
    const totalValue = medicines.reduce((sum, med) => sum + (med.stock * med.price), 0);
    const lowStockItems = medicines.filter(med => med.stock < med.reorder_level).length;
    const outOfStockItems = medicines.filter(med => med.stock === 0).length;

    // Category breakdown
    const categoryStats = medicines.reduce((acc, med) => {
      acc[med.category] = (acc[med.category] || 0) + 1;
      return acc;
    }, {});

    res.json({
      totalItems,
      totalValue,
      lowStockItems,
      outOfStockItems,
      categoryBreakdown: categoryStats,
      lowStockPercentage: totalItems > 0 ? Math.round((lowStockItems / totalItems) * 100) : 0
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inventory statistics', details: error.message });
  }
});

// Get stock movement history
router.get('/:id/movements', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 50 } = req.query;

    const { data, error } = await supabase
      .from('inventory_movements')
      .select('*')
      .eq('medicine_id', id)
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (error) throw error;

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stock movements', details: error.message });
  }
});

// Update medicine details
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, reorderLevel, description, manufacturer } = req.body;

    const { data, error } = await supabase
      .from('medicines')
      .update({
        name,
        category,
        price,
        reorder_level: reorderLevel,
        description,
        manufacturer,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: 'Medicine updated successfully',
      medicine: data
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update medicine', details: error.message });
  }
});

export default router;
