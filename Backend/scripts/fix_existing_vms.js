const pool = require('../config/database');

async function fixExistingVMs() {
  try {
    console.log('🔄 Fixing existing VMs...');
    
    // Update VMs that have null or missing cost_hourly
    await pool.query(`
      UPDATE virtual_machines 
      SET cost_hourly = 0.05 
      WHERE cost_hourly IS NULL OR cost_hourly = 0
    `);
    
    // Update VMs that have null apps
    await pool.query(`
      UPDATE virtual_machines 
      SET apps = '[]' 
      WHERE apps IS NULL
    `);
    
    // Get all VMs to check
    const result = await pool.query('SELECT id, name, apps, cost_hourly FROM virtual_machines');
    console.log(`✅ Fixed ${result.rows.length} VMs:`);
    
    result.rows.forEach(vm => {
      console.log(`  - ${vm.name} (${vm.id}): apps=${vm.apps}, cost=${vm.cost_hourly}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Fix failed:', error);
    process.exit(1);
  }
}

fixExistingVMs();