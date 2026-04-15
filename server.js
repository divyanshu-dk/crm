const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'luxe-tiles-secret-key-2026';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database connection
const db = new sqlite3.Database('./crm.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// ===== AUTH ROUTES =====

// Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.full_name,
        email: user.email,
        role: user.role
      }
    });
  });
});

// Get current user
app.get('/api/auth/me', authenticateToken, (req, res) => {
  db.get('SELECT id, username, full_name, email, role FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(user);
  });
});

// ===== DASHBOARD STATS =====

// Sales employee stats
app.get('/api/stats/sales/:userId', authenticateToken, (req, res) => {
  const userId = req.params.userId;

  const stats = {};

  // Total leads this month
  db.get(`
    SELECT COUNT(*) as count FROM leads 
    WHERE assigned_to = ? 
    AND strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
  `, [userId], (err, result) => {
    stats.totalLeads = result?.count || 0;

    // Completed deals this month
    db.get(`
      SELECT COUNT(*) as count FROM sales 
      WHERE user_id = ? 
      AND strftime('%Y-%m', sale_date) = strftime('%Y-%m', 'now')
    `, [userId], (err, result) => {
      stats.completedDeals = result?.count || 0;

      // Pending follow-ups
      db.get(`
        SELECT COUNT(*) as count FROM activities 
        WHERE user_id = ? AND status = 'pending'
      `, [userId], (err, result) => {
        stats.pendingFollowups = result?.count || 0;

        // Revenue generated this month
        db.get(`
          SELECT SUM(final_amount) as revenue FROM sales 
          WHERE user_id = ? 
          AND strftime('%Y-%m', sale_date) = strftime('%Y-%m', 'now')
        `, [userId], (err, result) => {
          stats.revenue = result?.revenue || 0;

          res.json(stats);
        });
      });
    });
  });
});

// Admin stats
app.get('/api/stats/admin', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const stats = {};

  // Active sales staff
  db.get(`SELECT COUNT(*) as count FROM users WHERE role = 'sales'`, (err, result) => {
    stats.activeSalesStaff = result?.count || 0;

    // Total clients
    db.get(`SELECT COUNT(*) as count FROM clients`, (err, result) => {
      stats.totalClients = result?.count || 0;

      // Active deals
      db.get(`SELECT COUNT(*) as count FROM leads WHERE status NOT IN ('won', 'lost')`, (err, result) => {
        stats.activeDeals = result?.count || 0;

        // Monthly revenue
        db.get(`
          SELECT SUM(final_amount) as revenue FROM sales 
          WHERE strftime('%Y-%m', sale_date) = strftime('%Y-%m', 'now')
        `, (err, result) => {
          stats.monthlyRevenue = result?.revenue || 0;

          res.json(stats);
        });
      });
    });
  });
});

// ===== CLIENTS ROUTES =====

// Get all clients
app.get('/api/clients', authenticateToken, (req, res) => {
  const { assigned_to } = req.query;
  
  let query = `
    SELECT c.*, u.full_name as assigned_to_name 
    FROM clients c 
    LEFT JOIN users u ON c.assigned_to = u.id
  `;
  
  const params = [];
  
  if (assigned_to) {
    query += ' WHERE c.assigned_to = ?';
    params.push(assigned_to);
  }
  
  query += ' ORDER BY c.created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Get single client
app.get('/api/clients/:id', authenticateToken, (req, res) => {
  db.get(`
    SELECT c.*, u.full_name as assigned_to_name 
    FROM clients c 
    LEFT JOIN users u ON c.assigned_to = u.id 
    WHERE c.id = ?
  `, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json(row);
  });
});

// Create client
app.post('/api/clients', authenticateToken, (req, res) => {
  const { name, email, phone, address, city, state, assigned_to, project_value, source, notes } = req.body;

  db.run(`
    INSERT INTO clients (name, email, phone, address, city, state, assigned_to, project_value, source, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [name, email, phone, address, city, state, assigned_to, project_value, source, notes], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ id: this.lastID, message: 'Client created successfully' });
  });
});

// Update client
app.put("/api/clients/:id", authenticateToken, (req, res) => {
  const { assigned_to, work_status, revisit_count } = req.body;

  db.run(
    `UPDATE clients 
     SET assigned_to = COALESCE(?, assigned_to),
         work_status = COALESCE(?, work_status),
         revisit_count = COALESCE(?, revisit_count)
     WHERE id = ?`,
    [assigned_to, work_status, revisit_count, req.params.id],
    function (err) {
      if (err) {
        console.log("DB ERROR:", err);
        return res.status(500).json({ error: "Database error" });
      }

      res.json({ success: true });
    }
  );
});

// Delete client
app.delete('/api/clients/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  db.run('DELETE FROM clients WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ message: 'Client deleted successfully' });
  });
});

// ===== ACTIVITIES ROUTES =====

// Get activities
app.get('/api/activities', authenticateToken, (req, res) => {
  const { user_id, client_id, status } = req.query;
  
  let query = `
    SELECT a.*, c.name as client_name, u.full_name as user_name
    FROM activities a
    LEFT JOIN clients c ON a.client_id = c.id
    LEFT JOIN users u ON a.user_id = u.id
    WHERE 1=1
  `;
  
  const params = [];
  
  if (user_id) {
    query += ' AND a.user_id = ?';
    params.push(user_id);
  }
  
  if (client_id) {
    query += ' AND a.client_id = ?';
    params.push(client_id);
  }
  
  if (status) {
    query += ' AND a.status = ?';
    params.push(status);
  }
  
  query += ' ORDER BY a.due_date ASC, a.created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Create activity
app.post('/api/activities', authenticateToken, (req, res) => {
  const { client_id, activity_type, subject, description, due_date } = req.body;

  db.run(`
    INSERT INTO activities (client_id, user_id, activity_type, subject, description, due_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [client_id, req.user.id, activity_type, subject, description, due_date], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ id: this.lastID, message: 'Activity created successfully' });
  });
});

// Update activity status
app.patch('/api/activities/:id', authenticateToken, (req, res) => {
  const { status } = req.body;
  const completed_at = status === 'completed' ? new Date().toISOString() : null;

  db.run(`
    UPDATE activities 
    SET status = ?, completed_at = ?
    WHERE id = ?
  `, [status, completed_at, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ message: 'Activity updated successfully' });
  });
});

// ===== PRODUCTS ROUTES =====

// Get all products
app.get('/api/products', authenticateToken, (req, res) => {
  db.all('SELECT * FROM products ORDER BY category, name', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Update product
app.put('/api/products/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const { name, category, description, stock_quantity, unit, reorder_level, price } = req.body;

  db.run(`
    UPDATE products 
    SET name = ?, category = ?, description = ?, stock_quantity = ?, 
        unit = ?, reorder_level = ?, price = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `, [name, category, description, stock_quantity, unit, reorder_level, price, req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ message: 'Product updated successfully' });
  });
});

// ===== USERS/EMPLOYEES ROUTES =====

// Get all users
app.get('/api/users', authenticateToken, (req, res) => {
  db.all('SELECT id, username, full_name, email, role, created_at FROM users ORDER BY full_name', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Get sales performance
app.get('/api/users/performance', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  db.all(`
    SELECT 
      u.id,
      u.username,
      u.full_name,
      COUNT(DISTINCT l.id) as total_leads,
      COUNT(DISTINCT CASE WHEN l.status = 'won' THEN l.id END) as conversions,
      COALESCE(SUM(s.final_amount), 0) as revenue
    FROM users u
    LEFT JOIN leads l ON u.id = l.assigned_to
    LEFT JOIN sales s ON u.id = s.user_id AND strftime('%Y-%m', s.sale_date) = strftime('%Y-%m', 'now')
    WHERE u.role = 'sales'
    GROUP BY u.id, u.username, u.full_name
    ORDER BY revenue DESC
  `, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// ===== LEADS ROUTES =====

// Get leads
app.get('/api/leads', authenticateToken, (req, res) => {
  const { assigned_to } = req.query;
  
  let query = `
    SELECT l.*, c.name as client_name, c.phone as client_phone, u.full_name as assigned_to_name
    FROM leads l
    LEFT JOIN clients c ON l.client_id = c.id
    LEFT JOIN users u ON l.assigned_to = u.id
  `;
  
  const params = [];
  
  if (assigned_to) {
    query += ' WHERE l.assigned_to = ?';
    params.push(assigned_to);
  }
  
  query += ' ORDER BY l.created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API ready at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    }
    console.log('\n👋 Server shutdown gracefully');
    process.exit(0);
  });
});
