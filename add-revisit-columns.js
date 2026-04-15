
const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./crm.db');

const migrations = [
  `ALTER TABLE clients ADD COLUMN revisit_required TEXT DEFAULT 'no'`,
  `ALTER TABLE clients ADD COLUMN revisit_date TEXT`,
  `ALTER TABLE clients ADD COLUMN revisit_reason TEXT`
];

let completed = 0;
migrations.forEach((sql, index) => {
  db.run(sql, (err) => {
    if (err && !err.message.includes('duplicate column')) {
      console.error(`Migration ${index + 1} failed:`, err.message);
    } else {
      console.log(`✓ Migration ${index + 1}: ${sql.split(' ')[3]} column added`);
    }
    completed++;
    if (completed === migrations.length) {
      console.log('✅ All revisit columns added');
      db.close();
    }
  });
});

