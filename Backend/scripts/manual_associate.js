const pool = require('../config/database');

async function manualAssociate() {
  try {
    console.log('🔧 Manually associating conversations...');
    
    // Get the most recent VM
    const vmResult = await pool.query(`
      SELECT id, name FROM virtual_machines 
      WHERE name LIKE '%accounting-vm%' 
      ORDER BY created_at DESC LIMIT 1
    `);
    
    if (vmResult.rows.length > 0) {
      const vm = vmResult.rows[0];
      console.log(`Target VM: ${vm.name} (${vm.id})`);
      
      // Associate the most recent general chat messages with this VM
      const updateResult = await pool.query(`
        UPDATE chat_history 
        SET instance_id = $1
        WHERE user_id = 'USR664047999' 
        AND instance_id IS NULL
        AND id IN (
          SELECT id FROM chat_history 
          WHERE user_id = 'USR664047999' AND instance_id IS NULL
          ORDER BY timestamp DESC 
          LIMIT 3
        )
      `, [vm.id]);
      
      console.log(`✅ Associated ${updateResult.rowCount} messages with ${vm.name}`);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed:', error);
    process.exit(1);
  }
}

manualAssociate();