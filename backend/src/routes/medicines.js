const express = require('express');
const db = require('../config/db');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// GET /api/medicines
router.get('/', auth, async (req, res) => {
  try {
    const { search, category, status, page = 1, limit = 50 } = req.query;
    let query = `SELECT m.*, s.name AS supplier_name FROM medicines m LEFT JOIN suppliers s ON m.supplier_id = s.id WHERE m.is_active = true`;
    const params = [];
    if (search) { params.push(`%${search}%`); query += ` AND (m.name ILIKE $${params.length} OR m.generic_name ILIKE $${params.length} OR m.barcode = $${params.length})`; }
    if (category) { params.push(category); query += ` AND m.category = $${params.length}`; }
    if (status === 'low')      query += ` AND m.stock_quantity <= m.min_stock`;
    if (status === 'expiring') query += ` AND m.expiry_date <= NOW() + INTERVAL '90 days'`;
    if (status === 'out')      query += ` AND m.stock_quantity = 0`;
    query += ` ORDER BY m.name LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, (page - 1) * limit);
    const result = await db.query(query, params);
    res.json({ success: true, data: result.rows, count: result.rowCount });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/medicines/barcode/:barcode
router.get('/barcode/:barcode', auth, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM medicines WHERE barcode = $1 AND is_active = true', [req.params.barcode]);
    if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/medicines
router.post('/', auth, authorize('admin', 'pharmacist'), async (req, res) => {
  try {
    const { name, generic_name, category, barcode, manufacturer, unit, purchase_price, selling_price, stock_quantity, min_stock, expiry_date, batch_number, supplier_id, description } = req.body;
    const result = await db.query(
      `INSERT INTO medicines (name,generic_name,category,barcode,manufacturer,unit,purchase_price,selling_price,stock_quantity,min_stock,expiry_date,batch_number,supplier_id,description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
      [name, generic_name, category, barcode, manufacturer, unit, purchase_price, selling_price, stock_quantity, min_stock, expiry_date, batch_number, supplier_id, description]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// PUT /api/medicines/:id
router.put('/:id', auth, authorize('admin', 'pharmacist'), async (req, res) => {
  try {
    const { name, generic_name, category, barcode, manufacturer, unit, purchase_price, selling_price, stock_quantity, min_stock, expiry_date, batch_number, supplier_id, description } = req.body;
    const result = await db.query(
      `UPDATE medicines SET name=$1,generic_name=$2,category=$3,barcode=$4,manufacturer=$5,unit=$6,purchase_price=$7,selling_price=$8,stock_quantity=$9,min_stock=$10,expiry_date=$11,batch_number=$12,supplier_id=$13,description=$14,updated_at=NOW()
       WHERE id=$15 AND is_active=true RETURNING *`,
      [name, generic_name, category, barcode, manufacturer, unit, purchase_price, selling_price, stock_quantity, min_stock, expiry_date, batch_number, supplier_id, description, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Medicine not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// DELETE /api/medicines/:id
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    await db.query('UPDATE medicines SET is_active=false,updated_at=NOW() WHERE id=$1', [req.params.id]);
    res.json({ success: true, message: 'Medicine deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
