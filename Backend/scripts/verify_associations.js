const pool = require('../config/database');

async function verifyAssociations() {
  try {
    const result = await pool.query(`
      SELECT instance_id, COUNT(*) as msg_count 
      FROM chat_history 
      WHERE instance_id IS NOT NULL 
      GROUP BY instance_id
    `);
    
    console.log('VMs with chat history:');
    result.rows.forEach(row => {
      console.log(`  ${row.instance_id}: ${row.msg_count} messages`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed:', error);
    process.exit(1);
  }
}

verifyAssociations();