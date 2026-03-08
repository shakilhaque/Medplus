require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

const seed = async () => {
  try {
    console.log('🌱 Seeding database...');

    // Admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    await db.query(`
      INSERT INTO users (name, email, password, role) VALUES
      ('Admin User', 'admin@medplus.com', $1, 'admin'),
      ('Lead Pharmacist', 'pharma@medplus.com', $1, 'pharmacist'),
      ('Cashier One', 'cashier@medplus.com', $1, 'cashier')
      ON CONFLICT (email) DO NOTHING
    `, [hashedPassword]);
    console.log('✅ Users seeded');

    // Suppliers
    await db.query(`
      INSERT INTO suppliers (name, contact_person, phone, email, address) VALUES
      ('Square Pharmaceuticals', 'Mr. Rahman', '+880 1700-111111', 'supply@square.com', 'Dhaka, Bangladesh'),
      ('Beximco Pharma', 'Ms. Fatema', '+880 1700-222222', 'supply@beximco.com', 'Gazipur, Bangladesh'),
      ('Renata Limited', 'Mr. Karim', '+880 1700-333333', 'supply@renata.com', 'Chittagong, Bangladesh'),
      ('Healthcare Pharma', 'Mr. Hasan', '+880 1700-444444', 'supply@healthcare.com', 'Sylhet, Bangladesh')
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ Suppliers seeded');

    // Medicines
    const suppliers = await db.query('SELECT id FROM suppliers LIMIT 4');
    const [s1, s2, s3, s4] = suppliers.rows.map(r => r.id);
    await db.query(`
      INSERT INTO medicines (name, generic_name, category, barcode, manufacturer, unit, purchase_price, selling_price, stock_quantity, min_stock, expiry_date, batch_number, supplier_id) VALUES
      ('Paracetamol 500mg','Acetaminophen','Analgesic','8901234560001','Square Pharma','Tablet',2.5,5.0,450,50,'2025-06-30','B2024-001',$1),
      ('Amoxicillin 250mg','Amoxicillin','Antibiotic','8901234560002','Beximco Pharma','Capsule',8.0,15.0,120,30,'2025-09-15','B2024-002',$2),
      ('Metformin 500mg','Metformin HCl','Antidiabetic','8901234560003','ACME Pharma','Tablet',3.0,7.0,25,40,'2026-03-20','B2024-003',$1),
      ('Atorvastatin 20mg','Atorvastatin','Cardiovascular','8901234560004','Renata Pharma','Tablet',12.0,25.0,80,20,'2025-04-10','B2024-004',$3),
      ('Omeprazole 20mg','Omeprazole','Antacid','8901234560005','Incepta Pharma','Capsule',5.0,12.0,200,30,'2025-12-31','B2024-005',$2),
      ('Azithromycin 500mg','Azithromycin','Antibiotic','8901234560006','Square Pharma','Tablet',15.0,30.0,60,20,'2025-04-25','B2024-006',$1),
      ('Cetirizine 10mg','Cetirizine HCl','Antihistamine','8901234560007','Drug Intl','Tablet',1.5,4.0,300,50,'2026-01-05','B2024-007',$2),
      ('Vitamin D3 1000IU','Cholecalciferol','Supplement','8901234560008','Nuvista Pharma','Capsule',6.0,14.0,10,25,'2025-03-15','B2024-008',$4)
      ON CONFLICT (barcode) DO NOTHING
    `, [s1, s2, s3, s4]);
    console.log('✅ Medicines seeded');

    // Customers
    await db.query(`
      INSERT INTO customers (name, phone, email, address, loyalty_points, total_purchases, visit_count) VALUES
      ('Ahmed Ali', '+880 1700-555555', 'ahmed@email.com', 'Gulshan, Dhaka', 125, 12500, 24),
      ('Fatema Khatun', '+880 1700-666666', 'fatema@email.com', 'Dhanmondi, Dhaka', 89, 8900, 18),
      ('Mohammad Hasan', '+880 1700-777777', 'hasan@email.com', 'Mirpur, Dhaka', 210, 21000, 45),
      ('Nasrin Begum', '+880 1700-888888', 'nasrin@email.com', 'Uttara, Dhaka', 56, 5600, 12)
      ON CONFLICT DO NOTHING
    `);
    console.log('✅ Customers seeded');

    console.log('\n🎉 Database seeded successfully!');
    console.log('   Login: admin@medplus.com / admin123\n');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    process.exit(0);
  }
};

seed();
