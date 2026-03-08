const express = require('express');
const db = require('../config/db');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();
router.get('/', auth, async (req, res) => {
  try { const r = await db.query('SELECT * FROM suppliers WHERE is_active=true ORDER BY name'); res.json({ success:true, data:r.rows }); }
  catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
router.post('/', auth, authorize('admin','pharmacist'), async (req, res) => {
  try {
    const { name, contact_person, phone, email, address, balance_due } = req.body;
    const r = await db.query('INSERT INTO suppliers (name,contact_person,phone,email,address,balance_due) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [name,contact_person,phone,email,address,balance_due||0]);
    res.status(201).json({ success:true, data:r.rows[0] });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
router.put('/:id', auth, authorize('admin','pharmacist'), async (req, res) => {
  try {
    const { name, contact_person, phone, email, address, balance_due } = req.body;
    const r = await db.query('UPDATE suppliers SET name=$1,contact_person=$2,phone=$3,email=$4,address=$5,balance_due=$6,updated_at=NOW() WHERE id=$7 RETURNING *', [name,contact_person,phone,email,address,balance_due,req.params.id]);
    res.json({ success:true, data:r.rows[0] });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try { await db.query('UPDATE suppliers SET is_active=false WHERE id=$1', [req.params.id]); res.json({ success:true }); }
  catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
module.exports = router;
