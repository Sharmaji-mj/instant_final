const pool = require('../config/database');
const fs = require('fs');
const path = require('path');

async function updateDatabase() {
  try {
    console.log('🔄 Updating database schema...');
    
    const sqlPath = path.join(__dirname, '..', 'database', 'update_vm_schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    await pool.query(sql);
    console.log('✅ Database schema updated successfully');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database update failed:', error);
    process.exit(1);
  }
}

updateDatabase();