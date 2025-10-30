const pool = require('../config/database');

async function checkVMApps() {
  try {
    console.log('🔍 Checking VM apps...');
    
    const result = await pool.query('SELECT id, name, apps FROM virtual_machines ORDER BY name');
    
    console.log(`Found ${result.rows.length} VMs:`);
    result.rows.forEach(vm => {
      let apps = vm.apps;
      if (typeof apps === 'string') {
        try {
          apps = JSON.parse(apps);
        } catch (e) {
          apps = [];
        }
      }
      console.log(`  - ${vm.name} (${vm.id}): ${apps?.length || 0} apps - ${apps?.join(', ') || 'None'}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Check failed:', error);
    process.exit(1);
  }
}

checkVMApps();