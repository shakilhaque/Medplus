const express = require('express');
const db = require('../config/db');
const { auth } = require('../middleware/auth');
const router = express.Router();
router.get('/alerts', auth, async (req, res) => {
  try {
    const [low, expiring] = await Promise.all([
      db.query('SELECT * FROM medicines WHERE stock_quantity<=min_stock AND is_active=true ORDER BY stock_quantity LIMIT 20'),
      db.query("SELECT * FROM medicines WHERE expiry_date<=NOW()+INTERVAL '90 days' AND expiry_date>NOW() AND is_active=true ORDER BY expiry_date LIMIT 20"),
    ]);
    res.json({ success:true, data:{ lowStock:low.rows, expiring:expiring.rows } });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
router.patch('/:id/adjust', auth, async (req, res) => {
  try {
    const { quantity, reason } = req.body;
    const r = await db.query('UPDATE medicines SET stock_quantity=stock_quantity+$1,updated_at=NOW() WHERE id=$2 RETURNING *',[quantity,req.params.id]);
    res.json({ success:true, data:r.rows[0] });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
module.exports = router;
