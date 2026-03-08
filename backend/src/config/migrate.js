require('dotenv').config();
const db = require('./db');

const createTables = async () => {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    console.log('🔄 Running migrations...');

    // Users
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(100) NOT NULL,
        email       VARCHAR(150) UNIQUE NOT NULL,
        password    VARCHAR(255) NOT NULL,
        role        VARCHAR(20) CHECK (role IN ('admin','pharmacist','cashier')) DEFAULT 'cashier',
        is_active   BOOLEAN DEFAULT true,
        created_at  TIMESTAMP DEFAULT NOW(),
        updated_at  TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    `);

    // Suppliers
    await client.query(`
      CREATE TABLE IF NOT EXISTS suppliers (
        id              SERIAL PRIMARY KEY,
        name            VARCHAR(200) NOT NULL,
        contact_person  VARCHAR(100),
        phone           VARCHAR(30),
        email           VARCHAR(150),
        address         TEXT,
        balance_due     DECIMAL(12,2) DEFAULT 0,
        total_purchases DECIMAL(12,2) DEFAULT 0,
        is_active       BOOLEAN DEFAULT true,
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
      );
    `);

    // Medicines
    await client.query(`
      CREATE TABLE IF NOT EXISTS medicines (
        id              SERIAL PRIMARY KEY,
        name            VARCHAR(200) NOT NULL,
        generic_name    VARCHAR(200),
        category        VARCHAR(100),
        barcode         VARCHAR(100) UNIQUE,
        manufacturer    VARCHAR(200),
        unit            VARCHAR(50) DEFAULT 'Tablet',
        purchase_price  DECIMAL(10,2) NOT NULL DEFAULT 0,
        selling_price   DECIMAL(10,2) NOT NULL DEFAULT 0,
        stock_quantity  INTEGER DEFAULT 0,
        min_stock       INTEGER DEFAULT 20,
        expiry_date     DATE,
        batch_number    VARCHAR(100),
        supplier_id     INTEGER REFERENCES suppliers(id) ON DELETE SET NULL,
        description     TEXT,
        is_active       BOOLEAN DEFAULT true,
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_medicines_barcode   ON medicines(barcode);
      CREATE INDEX IF NOT EXISTS idx_medicines_name      ON medicines(name);
      CREATE INDEX IF NOT EXISTS idx_medicines_category  ON medicines(category);
      CREATE INDEX IF NOT EXISTS idx_medicines_expiry    ON medicines(expiry_date);
      CREATE INDEX IF NOT EXISTS idx_medicines_stock     ON medicines(stock_quantity);
    `);

    // Customers
    await client.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id              SERIAL PRIMARY KEY,
        name            VARCHAR(150) NOT NULL,
        phone           VARCHAR(30),
        email           VARCHAR(150),
        address         TEXT,
        loyalty_points  INTEGER DEFAULT 0,
        total_purchases DECIMAL(12,2) DEFAULT 0,
        visit_count     INTEGER DEFAULT 0,
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
    `);

    // Sales
    await client.query(`
      CREATE TABLE IF NOT EXISTS sales (
        id              SERIAL PRIMARY KEY,
        invoice_number  VARCHAR(50) UNIQUE NOT NULL,
        customer_id     INTEGER REFERENCES customers(id) ON DELETE SET NULL,
        cashier_id      INTEGER REFERENCES users(id),
        subtotal        DECIMAL(12,2) NOT NULL DEFAULT 0,
        discount_pct    DECIMAL(5,2) DEFAULT 0,
        discount_amt    DECIMAL(12,2) DEFAULT 0,
        tax_pct         DECIMAL(5,2) DEFAULT 5,
        tax_amt         DECIMAL(12,2) DEFAULT 0,
        total_amount    DECIMAL(12,2) NOT NULL DEFAULT 0,
        payment_method  VARCHAR(30) CHECK (payment_method IN ('cash','card','split')) DEFAULT 'cash',
        cash_paid       DECIMAL(12,2) DEFAULT 0,
        change_amount   DECIMAL(12,2) DEFAULT 0,
        notes           TEXT,
        sale_date       TIMESTAMP DEFAULT NOW(),
        created_at      TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_sales_invoice  ON sales(invoice_number);
      CREATE INDEX IF NOT EXISTS idx_sales_date     ON sales(sale_date);
      CREATE INDEX IF NOT EXISTS idx_sales_customer ON sales(customer_id);
    `);

    // Sale items
    await client.query(`
      CREATE TABLE IF NOT EXISTS sale_items (
        id              SERIAL PRIMARY KEY,
        sale_id         INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
        medicine_id     INTEGER REFERENCES medicines(id),
        medicine_name   VARCHAR(200) NOT NULL,
        quantity        INTEGER NOT NULL,
        unit_price      DECIMAL(10,2) NOT NULL,
        total_price     DECIMAL(12,2) NOT NULL,
        batch_number    VARCHAR(100),
        expiry_date     DATE,
        created_at      TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_sale_items_sale     ON sale_items(sale_id);
      CREATE INDEX IF NOT EXISTS idx_sale_items_medicine ON sale_items(medicine_id);
    `);

    // Purchase Orders
    await client.query(`
      CREATE TABLE IF NOT EXISTS purchase_orders (
        id              SERIAL PRIMARY KEY,
        po_number       VARCHAR(50) UNIQUE NOT NULL,
        supplier_id     INTEGER REFERENCES suppliers(id),
        ordered_by      INTEGER REFERENCES users(id),
        status          VARCHAR(30) CHECK (status IN ('pending','received','cancelled')) DEFAULT 'pending',
        total_amount    DECIMAL(12,2) DEFAULT 0,
        notes           TEXT,
        order_date      TIMESTAMP DEFAULT NOW(),
        received_date   TIMESTAMP,
        created_at      TIMESTAMP DEFAULT NOW(),
        updated_at      TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_po_status ON purchase_orders(status);
      CREATE INDEX IF NOT EXISTS idx_po_date   ON purchase_orders(order_date);
    `);

    // Purchase items
    await client.query(`
      CREATE TABLE IF NOT EXISTS purchase_items (
        id              SERIAL PRIMARY KEY,
        po_id           INTEGER NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
        medicine_id     INTEGER REFERENCES medicines(id),
        medicine_name   VARCHAR(200) NOT NULL,
        quantity        INTEGER NOT NULL,
        unit_cost       DECIMAL(10,2) NOT NULL,
        total_cost      DECIMAL(12,2) NOT NULL,
        batch_number    VARCHAR(100),
        expiry_date     DATE,
        created_at      TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_pi_po ON purchase_items(po_id);
    `);

    // Payments
    await client.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id              SERIAL PRIMARY KEY,
        sale_id         INTEGER REFERENCES sales(id),
        amount          DECIMAL(12,2) NOT NULL,
        method          VARCHAR(30) NOT NULL,
        reference       VARCHAR(100),
        payment_date    TIMESTAMP DEFAULT NOW()
      );
    `);

    await client.query('COMMIT');
    console.log('✅ All tables created successfully!\n');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', err.message);
    throw err;
  } finally {
    client.release();
    process.exit(0);
  }
};

createTables().catch(console.error);
