const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const db = new sqlite3.Database('./crm.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Create tables
db.serialize(() => {
  // Users table (employees and admin)
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT,
      role TEXT NOT NULL CHECK(role IN ('admin', 'sales')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating users table:', err);
    else console.log('✓ Users table created');
  });

  // Clients table
  db.run(`
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT NOT NULL,
      address TEXT,
      city TEXT,
      state TEXT,
      assigned_to INTEGER,
      project_value REAL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed', 'lost')),
      source TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (assigned_to) REFERENCES users(id)
    )
  `, (err) => {
    if (err) console.error('Error creating clients table:', err);
    else console.log('✓ Clients table created');
  });

  // Products/Inventory table
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL CHECK(category IN ('tiles', 'sanitaryware', 'fixtures', 'custom')),
      description TEXT,
      stock_quantity REAL,
      unit TEXT,
      reorder_level REAL,
      price REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Error creating products table:', err);
    else console.log('✓ Products table created');
  });

  // Leads/Opportunities table
  db.run(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL,
      product_interest TEXT,
      lead_value REAL,
      probability INTEGER DEFAULT 50,
      status TEXT DEFAULT 'new' CHECK(status IN ('new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost')),
      assigned_to INTEGER,
      expected_close_date DATE,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (client_id) REFERENCES clients(id),
      FOREIGN KEY (assigned_to) REFERENCES users(id)
    )
  `, (err) => {
    if (err) console.error('Error creating leads table:', err);
    else console.log('✓ Leads table created');
  });

  // Activities/Follow-ups table
  db.run(`
    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      activity_type TEXT NOT NULL CHECK(activity_type IN ('call', 'email', 'meeting', 'site_visit', 'quotation', 'follow_up')),
      subject TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'cancelled')),
      due_date DATETIME,
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (client_id) REFERENCES clients(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `, (err) => {
    if (err) console.error('Error creating activities table:', err);
    else console.log('✓ Activities table created');
  });

  // Sales/Deals table
  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      product_id INTEGER,
      quantity REAL,
      unit_price REAL,
      total_amount REAL NOT NULL,
      discount REAL DEFAULT 0,
      final_amount REAL NOT NULL,
      payment_status TEXT DEFAULT 'pending' CHECK(payment_status IN ('pending', 'partial', 'paid')),
      sale_date DATE,
      delivery_date DATE,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (client_id) REFERENCES clients(id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
  `, (err) => {
    if (err) console.error('Error creating sales table:', err);
    else console.log('✓ Sales table created');
  });

  // Insert sample data
  console.log('\n--- Inserting sample data ---\n');

  // Hash password for users
  const adminPassword = bcrypt.hashSync('admin123', 10);
  const salesPassword = bcrypt.hashSync('sales123', 10);

  // Insert users
  const insertUser = db.prepare('INSERT INTO users (username, password, full_name, email, role) VALUES (?, ?, ?, ?, ?)');
  insertUser.run('admin', adminPassword, 'Admin User', 'admin@luxetiles.com', 'admin');
  insertUser.run('arun.kumar', salesPassword, 'Arun Kumar', 'arun@luxetiles.com', 'sales');
  insertUser.run('sneha.patel', salesPassword, 'Sneha Patel', 'sneha@luxetiles.com', 'sales');
  insertUser.run('rajesh.sharma', salesPassword, 'Rajesh Sharma', 'rajesh@luxetiles.com', 'sales');
  insertUser.finalize(() => console.log('✓ Sample users created (admin/admin123, arun.kumar/sales123)'));

  // Insert products
  const insertProduct = db.prepare('INSERT INTO products (name, category, description, stock_quantity, unit, reorder_level, price) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertProduct.run('Marble Designer Tiles', 'tiles', 'Premium marble finish tiles', 850, 'sq.ft', 500, 250);
  insertProduct.run('Ceramic Floor Tiles', 'tiles', 'Durable ceramic tiles for flooring', 1200, 'sq.ft', 600, 180);
  insertProduct.run('Premium Toilet Suite', 'sanitaryware', 'Modern wall-mounted toilet', 45, 'units', 20, 15000);
  insertProduct.run('Designer Basin', 'sanitaryware', 'Contemporary wash basin', 38, 'units', 15, 8500);
  insertProduct.run('Chrome Bath Fixtures', 'fixtures', 'Premium chrome fixtures set', 12, 'units', 15, 12000);
  insertProduct.run('Shower Panel System', 'fixtures', 'Luxury rainfall shower system', 25, 'units', 10, 18000);
  insertProduct.finalize(() => console.log('✓ Sample products created'));

  // Insert clients
  const insertClient = db.prepare('INSERT INTO clients (name, email, phone, address, city, state, assigned_to, project_value, status, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertClient.run('Suresh Reddy', 'suresh.reddy@email.com', '+91 98765 43210', '123 MG Road', 'Bangalore', 'Karnataka', 2, 250000, 'in_progress', 'Website');
  insertClient.run('Anjali Verma', 'anjali.v@email.com', '+91 98765 43211', '456 Sector 15', 'Noida', 'Uttar Pradesh', 3, 180000, 'pending', 'Referral');
  insertClient.run('Vikram Singh', 'vikram.s@email.com', '+91 98765 43212', '789 Civil Lines', 'Delhi', 'Delhi', 2, 320000, 'in_progress', 'Advertisement');
  insertClient.run('Meera Joshi', 'meera.joshi@email.com', '+91 98765 43213', '321 Anna Nagar', 'Chennai', 'Tamil Nadu', 3, 420000, 'completed', 'Walk-in');
  insertClient.run('Rahul Mehta', 'rahul.m@email.com', '+91 98765 43214', '654 Koregaon Park', 'Pune', 'Maharashtra', 4, 290000, 'in_progress', 'Website');
  insertClient.run('Kavita Gupta', 'kavita.g@email.com', '+91 98765 43215', '987 Salt Lake', 'Kolkata', 'West Bengal', 2, 195000, 'pending', 'Social Media');
  insertClient.finalize(() => console.log('✓ Sample clients created'));

  // Insert leads
  const insertLead = db.prepare('INSERT INTO leads (client_id, product_interest, lead_value, probability, status, assigned_to, expected_close_date) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertLead.run(1, 'Designer Tiles', 250000, 70, 'qualified', 2, '2026-04-20');
  insertLead.run(2, 'Sanitaryware', 180000, 50, 'contacted', 3, '2026-04-25');
  insertLead.run(3, 'Premium Fixtures', 320000, 65, 'proposal', 2, '2026-04-15');
  insertLead.run(5, 'Custom Design Tiles', 290000, 55, 'negotiation', 4, '2026-04-18');
  insertLead.finalize(() => console.log('✓ Sample leads created'));

  // Insert activities
  const insertActivity = db.prepare('INSERT INTO activities (client_id, user_id, activity_type, subject, description, status, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertActivity.run(1, 2, 'follow_up', 'Follow-up on tile selection', 'Client needs to finalize tile design', 'pending', '2026-04-09');
  insertActivity.run(2, 3, 'site_visit', 'Site measurement visit', 'Visit client site for measurements', 'pending', '2026-04-10');
  insertActivity.run(3, 2, 'quotation', 'Send revised quotation', 'Update quotation with new fixtures', 'pending', '2026-04-08');
  insertActivity.run(5, 4, 'meeting', 'Design discussion meeting', 'Discuss custom tile designs', 'completed', '2026-04-05');
  insertActivity.finalize(() => console.log('✓ Sample activities created'));

  // Insert sales
  const insertSale = db.prepare('INSERT INTO sales (client_id, user_id, product_id, quantity, unit_price, total_amount, discount, final_amount, payment_status, sale_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertSale.run(4, 3, 1, 500, 250, 125000, 5000, 120000, 'paid', '2026-04-05');
  insertSale.run(4, 3, 3, 2, 15000, 30000, 2000, 28000, 'paid', '2026-04-05');
  insertSale.finalize(() => console.log('✓ Sample sales created'));

  console.log('\n✅ Database initialization complete!\n');
});

db.close((err) => {
  if (err) {
    console.error('Error closing database:', err);
  } else {
    console.log('Database connection closed');
  }
});
