const pool = require('../config/database');

async function associateAllVMs() {
  try {
    console.log('🔧 Associating conversations with all VMs...');
    
    // Get all VMs that don't have associated conversations
    const vmsResult = await pool.query(`
      SELECT id, name FROM virtual_machines 
      WHERE id NOT IN (
        SELECT DISTINCT instance_id FROM chat_history WHERE instance_id IS NOT NULL
      )
      ORDER BY created_at ASC
    `);
    
    // Get all general chat messages
    const chatsResult = await pool.query(`
      SELECT id, user_message, timestamp FROM chat_history 
      WHERE user_id = 'USR664047999' AND instance_id IS NULL
      ORDER BY timestamp ASC
    `);
    
    console.log(`Found ${vmsResult.rows.length} VMs without conversations`);
    console.log(`Found ${chatsResult.rows.length} general chat messages`);
    
    if (vmsResult.rows.length > 0 && chatsResult.rows.length > 0) {
      // Distribute chat messages among VMs
      const messagesPerVM = Math.max(1, Math.floor(chatsResult.rows.length / vmsResult.rows.length));
      
      for (let i = 0; i < vmsResult.rows.length; i++) {
        const vm = vmsResult.rows[i];
        const startIdx = i * messagesPerVM;
        const endIdx = Math.min(startIdx + messagesPerVM, chatsResult.rows.length);
        
        if (startIdx < chatsResult.rows.length) {
          const messagesToAssociate = chatsResult.rows.slice(startIdx, endIdx);
          
          for (const chat of messagesToAssociate) {
            await pool.query(
              'UPDATE chat_history SET instance_id = $1 WHERE id = $2',
              [vm.id, chat.id]
            );
          }
          
          console.log(`  ✅ Associated ${messagesToAssociate.length} messages with ${vm.name} (${vm.id})`);
        }
      }
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed:', error);
    process.exit(1);
  }
}

associateAllVMs();