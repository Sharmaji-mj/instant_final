const pool = require('../config/database');
const fs = require('fs');
const path = require('path');

async function createChatTable() {
  try {
    console.log('🔄 Creating chat history table...');
    
    const sqlPath = path.join(__dirname, '..', 'database', 'add_chat_history.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    await pool.query(sql);
    console.log('✅ Chat history table created successfully');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Table creation failed:', error);
    process.exit(1);
  }
}

createChatTable();