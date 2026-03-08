const express = require('express');
const db = require('../config/db');
const { auth } = require('../middleware/auth');
const router = express.Router();
router.get('/', auth, async (req, res) => {
  try {
    const { search } = req.query;
    let q = 'SELECT * FROM customers WHERE 1=1';
    const p = [];
    if (search) { p.push(`%${search}%`); q += ` AND (name ILIKE $1 OR phone ILIKE $1)`; }
    q += ' ORDER BY name';
    const r = await db.query(q, p);
    res.json({ success:true, data:r.rows });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
router.post('/', auth, async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    const r = await db.query('INSERT INTO customers (name,phone,email,address) VALUES ($1,$2,$3,$4) RETURNING *', [name,phone,email,address]);
    res.status(201).json({ success:true, data:r.rows[0] });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
router.get('/:id/history', auth, async (req, res) => {
  try {
    const r = await db.query('SELECT * FROM sales WHERE customer_id=$1 ORDER BY sale_date DESC LIMIT 20', [req.params.id]);
    res.json({ success:true, data:r.rows });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
module.exports = router;
