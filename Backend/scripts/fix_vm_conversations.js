const pool = require('../config/database');

async function fixVMConversations() {
  try {
    console.log('🔧 Fixing VM conversation associations...');
    
    // Get recent VMs that don't have associated conversations
    const vmsResult = await pool.query(`
      SELECT id, name, created_at 
      FROM virtual_machines 
      WHERE created_at > NOW() - INTERVAL '1 day'
      ORDER BY created_at DESC
    `);
    
    console.log(`Found ${vmsResult.rows.length} recent VMs`);
    
    for (const vm of vmsResult.rows) {
      // Check if this VM already has associated chat
      const existingChat = await pool.query(
        'SELECT COUNT(*) FROM chat_history WHERE instance_id = $1',
        [vm.id]
      );
      
      if (parseInt(existingChat.rows[0].count) === 0) {
        // Associate recent general chat with this VM
        const updateResult = await pool.query(`
          UPDATE chat_history 
          SET instance_id = $1
          WHERE user_id = 'USR664047999' 
          AND instance_id IS NULL
          AND timestamp > $2
          AND id IN (
            SELECT id FROM chat_history 
            WHERE user_id = 'USR664047999' AND instance_id IS NULL
            AND timestamp > $2
            ORDER BY timestamp DESC 
            LIMIT 5
          )
        `, [vm.id, vm.created_at]);
        
        console.log(`  ✅ Associated ${updateResult.rowCount} messages with ${vm.name} (${vm.id})`);
      } else {
        console.log(`  ⏭️ ${vm.name} already has ${existingChat.rows[0].count} associated messages`);
      }
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Fix failed:', error);
    process.exit(1);
  }
}

fixVMConversations();