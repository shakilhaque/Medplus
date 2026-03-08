const express = require('express');
const db = require('../config/db');
const { auth } = require('../middleware/auth');
const router = express.Router();

// POST /api/sales - Create a new sale
router.post('/', auth, async (req, res) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    const { customer_id, items, discount_pct = 0, tax_pct = 5, payment_method = 'cash', cash_paid = 0, notes } = req.body;

    // Generate invoice number
    const invResult = await client.query("SELECT COUNT(*)+1 AS n FROM sales WHERE sale_date::date = CURRENT_DATE");
    const invoiceNumber = `INV-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${String(invResult.rows[0].n).padStart(4,'0')}`;

    // Calculate totals
    let subtotal = 0;
    for (const item of items) {
      const med = await client.query('SELECT selling_price, stock_quantity FROM medicines WHERE id=$1', [item.medicine_id]);
      if (!med.rows[0]) throw new Error(`Medicine ${item.medicine_id} not found`);
      if (med.rows[0].stock_quantity < item.quantity) throw new Error(`Insufficient stock for medicine ${item.medicine_id}`);
      subtotal += med.rows[0].selling_price * item.quantity;
    }

    const discount_amt = (subtotal * discount_pct) / 100;
    const tax_amt = ((subtotal - discount_amt) * tax_pct) / 100;
    const total_amount = subtotal - discount_amt + tax_amt;
    const change_amount = payment_method === 'cash' ? Math.max(0, cash_paid - total_amount) : 0;

    // Create sale
    const saleResult = await client.query(
      `INSERT INTO sales (invoice_number,customer_id,cashier_id,subtotal,discount_pct,discount_amt,tax_pct,tax_amt,total_amount,payment_method,cash_paid,change_amount,notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
      [invoiceNumber, customer_id, req.user.id, subtotal, discount_pct, discount_amt, tax_pct, tax_amt, total_amount, payment_method, cash_paid, change_amount, notes]
    );
    const sale = saleResult.rows[0];

    // Add items and update stock
    for (const item of items) {
      const med = await client.query('SELECT * FROM medicines WHERE id=$1', [item.medicine_id]);
      const m = med.rows[0];
      await client.query(
        `INSERT INTO sale_items (sale_id,medicine_id,medicine_name,quantity,unit_price,total_price,batch_number,expiry_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [sale.id, item.medicine_id, m.name, item.quantity, m.selling_price, m.selling_price * item.quantity, m.batch_number, m.expiry_date]
      );
      await client.query('UPDATE medicines SET stock_quantity = stock_quantity - $1, updated_at=NOW() WHERE id=$2', [item.quantity, item.medicine_id]);
    }

    // Update customer stats
    if (customer_id) {
      await client.query(
        'UPDATE customers SET total_purchases=total_purchases+$1, visit_count=visit_count+1, loyalty_points=loyalty_points+$2, updated_at=NOW() WHERE id=$3',
        [total_amount, Math.floor(total_amount / 100), customer_id]
      );
    }

    await client.query('COMMIT');
    const fullSale = await db.query(
      `SELECT s.*, json_agg(si.*) AS items FROM sales s JOIN sale_items si ON s.id=si.sale_id WHERE s.id=$1 GROUP BY s.id`,
      [sale.id]
    );
    res.status(201).json({ success: true, data: fullSale.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: err.message });
  } finally { client.release(); }
});

// GET /api/sales
router.get('/', auth, async (req, res) => {
  try {
    const { from, to, page = 1, limit = 20 } = req.query;
    let query = `SELECT s.*, c.name AS customer_name FROM sales s LEFT JOIN customers c ON s.customer_id=c.id WHERE 1=1`;
    const params = [];
    if (from) { params.push(from); query += ` AND s.sale_date >= $${params.length}`; }
    if (to)   { params.push(to);   query += ` AND s.sale_date <= $${params.length}`; }
    query += ` ORDER BY s.sale_date DESC LIMIT $${params.length+1} OFFSET $${params.length+2}`;
    params.push(limit, (page-1)*limit);
    const result = await db.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/sales/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, c.name AS customer_name, json_agg(si.*) AS items FROM sales s LEFT JOIN customers c ON s.customer_id=c.id JOIN sale_items si ON s.id=si.sale_id WHERE s.id=$1 GROUP BY s.id, c.name`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Sale not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
