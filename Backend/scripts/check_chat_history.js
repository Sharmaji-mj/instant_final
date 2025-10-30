const pool = require('../config/database');

async function checkChatHistory() {
  try {
    console.log('🔍 Checking chat history...');
    
    const result = await pool.query('SELECT user_id, instance_id, user_message, ai_response, timestamp FROM chat_history ORDER BY timestamp DESC LIMIT 10');
    
    console.log(`Found ${result.rows.length} chat entries:`);
    result.rows.forEach(chat => {
      console.log(`  - ${chat.user_id} (${chat.instance_id || 'general'}): "${chat.user_message.substring(0, 50)}..." -> "${chat.ai_response.substring(0, 50)}..."`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Check failed:', error);
    process.exit(1);
  }
}

checkChatHistory();