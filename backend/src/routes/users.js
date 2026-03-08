const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();
router.get('/', auth, authorize('admin'), async (req, res) => {
  try { const r = await db.query('SELECT id,name,email,role,is_active,created_at FROM users ORDER BY name'); res.json({ success:true, data:r.rows }); }
  catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
router.post('/', auth, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const hashed = await bcrypt.hash(password, 12);
    const r = await db.query('INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3,$4) RETURNING id,name,email,role',[name,email,hashed,role]);
    res.status(201).json({ success:true, data:r.rows[0] });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
module.exports = router;
