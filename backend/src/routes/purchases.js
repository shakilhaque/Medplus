const express = require('express');
const db = require('../config/db');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();
router.get('/', auth, async (req, res) => {
  try {
    const r = await db.query('SELECT po.*, s.name AS supplier_name FROM purchase_orders po LEFT JOIN suppliers s ON po.supplier_id=s.id ORDER BY po.order_date DESC');
    res.json({ success:true, data:r.rows });
  } catch(err) { res.status(500).json({ success:false, message:err.message }); }
});
router.post('/', auth, authorize('admin','pharmacist'), async (req, res) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    const { supplier_id, items, notes } = req.body;
    const poNum = `PO-${Date.now()}`;
    const total = items.reduce((s,i)=>s+(i.quantity*i.unit_cost),0);
    const po = await client.query('INSERT INTO purchase_orders (po_number,supplier_id,ordered_by,total_amount,notes) VALUES ($1,$2,$3,$4,$5) RETURNING *', [poNum,supplier_id,req.user.id,total,notes]);
    for(const item of items) {
      const med = await client.query('SELECT name FROM medicines WHERE id=$1',[item.medicine_id]);
      await client.query('INSERT INTO purchase_items (po_id,medicine_id,medicine_name,quantity,unit_cost,total_cost,batch_number,expiry_date) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [po.rows[0].id,item.medicine_id,med.rows[0]?.name||'',item.quantity,item.unit_cost,item.quantity*item.unit_cost,item.batch_number,item.expiry_date]);
    }
    await client.query('COMMIT');
    res.status(201).json({ success:true, data:po.rows[0] });
  } catch(err) { await client.query('ROLLBACK'); res.status(500).json({ success:false, message:err.message }); }
  finally { client.release(); }
});
router.put('/:id/receive', auth, authorize('admin','pharmacist'), async (req, res) => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    const items = await client.query('SELECT * FROM purchase_items WHERE po_id=$1',[req.params.id]);
    for(const item of items.rows) {
      await client.query('UPDATE medicines SET stock_quantity=stock_quantity+$1,updated_at=NOW() WHERE id=$2',[item.quantity,item.medicine_id]);
    }
    await client.query("UPDATE purchase_orders SET status='received',received_date=NOW(),updated_at=NOW() WHERE id=$1",[req.params.id]);
    await client.query('COMMIT');
    res.json({ success:true, message:'Stock updated successfully' });
  } catch(err) { await client.query('ROLLBACK'); res.status(500).json({ success:false, message:err.message }); }
  finally { client.release(); }
});
module.exports = router;
