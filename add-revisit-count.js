const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./crm.db');

db.run(`ALTER TABLE clients ADD COLUMN revisit_count INTEGER DEFAULT 0`, function(err) {
  if (err && !err.message.includes('duplicate column name')) {
    console.error('Migration failed:', err.message);
  } else {
    console.log('✅ Added revisit_count column to clients table');
  }
  db.close((err) => {
    if (err) console.error('Close error:', err);
    process.exit(0);
  });
});
