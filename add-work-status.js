const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./crm.db');

db.run(`ALTER TABLE clients ADD COLUMN work_status TEXT DEFAULT 'pending' CHECK(work_status IN ('pending', 'completed'))`, (err) => {
  if (err) {
    console.log('work_status column may already exist or error:', err.message);
  } else {
    console.log('✓ Added work_status column');
  }
  db.close();
});
