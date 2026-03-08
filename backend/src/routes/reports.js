const express = require('express');
const db = require('../config/db');
const { auth } = require('../middleware/auth');
const router = express.Router();

router.get('/dashboard', auth, async (req, res) => {
  try {
    const [todaySales, weekSales, lowStock, expiring, topMeds] = await Promise.all([
      db.query("SELECT COALESCE(SUM(total_amount),0) AS total, COUNT(*) AS count FROM sales WHERE sale_date::date = CURRENT_DATE"),
      db.query("SELECT COALESCE(SUM(total_amount),0) AS total FROM sales WHERE sale_date >= NOW()-INTERVAL '7 days'"),
      db.query("SELECT * FROM medicines WHERE stock_quantity <= min_stock AND is_active=true ORDER BY stock_quantity LIMIT 10"),
      db.query("SELECT * FROM medicines WHERE expiry_date <= NOW()+INTERVAL '90 days' AND expiry_date > NOW() AND is_active=true ORDER BY expiry_date LIMIT 10"),
      db.query("SELECT m.name, SUM(si.quantity) AS total_sold FROM sale_items si JOIN medicines m ON si.medicine_id=m.id JOIN sales s ON si.sale_id=s.id WHERE s.sale_date >= NOW()-INTERVAL '30 days' GROUP BY m.id,m.name ORDER BY total_sold DESC LIMIT 5"),
    ]);
    res.json({ success:true, data: { today:todaySales.rows[0], week:weekSales.rows[0], lowStock:lowStock.rows, expiring:expiring.rows, topMedicines:topMeds.rows } });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});

router.get('/sales-trend', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const r = await db.query(
      `SELECT sale_date::date AS date, SUM(total_amount) AS revenue, COUNT(*) AS invoices FROM sales WHERE sale_date >= NOW()-INTERVAL '${parseInt(days)} days' GROUP BY sale_date::date ORDER BY date`
    );
    res.json({ success:true, data:r.rows });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});

router.get('/profit', auth, async (req, res) => {
  try {
    const r = await db.query(
      `SELECT s.sale_date::date AS date,
              SUM(si.total_price) AS revenue,
              SUM(si.quantity * m.purchase_price) AS cost,
              SUM(si.total_price) - SUM(si.quantity * m.purchase_price) AS profit
       FROM sale_items si JOIN sales s ON si.sale_id=s.id JOIN medicines m ON si.medicine_id=m.id
       WHERE s.sale_date >= NOW()-INTERVAL '30 days'
       GROUP BY s.sale_date::date ORDER BY date`
    );
    res.json({ success:true, data:r.rows });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});

module.exports = router;
