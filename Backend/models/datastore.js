// models/dataStore.js - PostgreSQL database operations
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');

// In-memory storage for non-persistent data
const deployments = new Map();
const subscriptions = new Map();
const licenses = new Map();
const licenseRequirements = new Map();
const licenseHistory = [];
const userRequests = new Map();

// Initialize sample subscriptions (in-memory for now)
const sampleSubscriptions = [
  {
    id: uuidv4(),
    name: 'Microsoft 365',
    plan: 'Business Standard',
    status: 'active',
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
    usedLicenses: 3,
    totalLicenses: 10
  },
  {
    id: uuidv4(),
    name: 'Adobe Creative Cloud',
    plan: 'All Apps',
    status: 'active',
    expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
    usedLicenses: 2,
    totalLicenses: 5
  }
];

sampleSubscriptions.forEach(sub => subscriptions.set(sub.id, sub));

console.log('✅ Sample data initialized');
console.log(`   - ${subscriptions.size} subscriptions`);

// Database functions
module.exports = {
  // Users
  async getUser(id) {
    const result = await pool.query('SELECT * FROM users WHERE user_id = $1', [id]);
    const user = result.rows[0];
    if (user) {
      // Add mock subscription data
      user.subscription = {
        type: 'trial',
        expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // 5 days from now
      };
    }
    return user;
  },
  
  async addUser(user) {
    const query = `
      INSERT INTO users (user_id, username, name, email, password, role, is_admin)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const result = await pool.query(query, [
      user.id, user.username, user.name, user.email, 
      user.password, user.role || 'user', user.isAdmin || false
    ]);
    return result.rows[0];
  },
  
  async getUserByEmail(email) {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0];
  },
  
  async getUserByUsername(username) {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    return result.rows[0];
  },
  
  async getAllUsers() {
    const result = await pool.query('SELECT * FROM users ORDER BY created_at DESC');
    return result.rows;
  },

  // Virtual Machines
  async getVM(id) {
    const result = await pool.query('SELECT * FROM virtual_machines WHERE id = $1', [id]);
    const vm = result.rows[0];
    if (vm && vm.apps && typeof vm.apps === 'string') {
      try {
        vm.apps = JSON.parse(vm.apps);
      } catch (e) {
        vm.apps = [];
      }
    } else if (vm && !vm.apps) {
      vm.apps = [];
    }
    return vm;
  },
  
  async addVM(vm) {
    const query = `
      INSERT INTO virtual_machines (id, name, user_id, status, cpu, ram, storage, os, ip_address, apps, cost_hourly, instance_type, region, size)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `;
    const result = await pool.query(query, [
      vm.id, vm.name, vm.userId, vm.status || 'stopped',
      vm.cpu || 1, vm.ram || 1024, vm.storage || 10,
      vm.os, vm.publicIp || vm.ip_address,
      JSON.stringify(vm.apps || []), vm.costHourly || 0.05,
      vm.instanceType || 't3.large', vm.region || 'eu-central-1',
      vm.size || 'small'
    ]);
    
    // Parse apps back to array
    if (result.rows[0] && result.rows[0].apps) {
      try {
        result.rows[0].apps = JSON.parse(result.rows[0].apps);
      } catch (e) {
        result.rows[0].apps = [];
      }
    }
    return result.rows[0];
  },
  
  async updateVM(id, vm) {
    const query = `
      UPDATE virtual_machines 
      SET name = $2, status = $3, cpu = $4, ram = $5, storage = $6, os = $7, ip_address = $8, 
          apps = $9, cost_hourly = $10, instance_type = $11, region = $12, size = $13, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    const result = await pool.query(query, [
      id, vm.name, vm.status, vm.cpu, vm.ram, vm.storage, vm.os, vm.publicIp || vm.ip_address,
      JSON.stringify(vm.apps || []), vm.costHourly || 0.05, vm.instanceType || 't3.large',
      vm.region || 'eu-central-1', vm.size || 'small'
    ]);
    
    // Parse apps back to array
    if (result.rows[0] && result.rows[0].apps) {
      try {
        result.rows[0].apps = JSON.parse(result.rows[0].apps);
      } catch (e) {
        result.rows[0].apps = [];
      }
    }
    return result.rows[0];
  },
  
  async deleteVM(id) {
    const result = await pool.query('DELETE FROM virtual_machines WHERE id = $1 RETURNING *', [id]);
    return result.rowCount > 0;
  },
  
  async getVMsByUser(userId) {
    const result = await pool.query('SELECT * FROM virtual_machines WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    // Parse apps field for each VM
    result.rows.forEach(vm => {
      if (vm.apps && typeof vm.apps === 'string') {
        try {
          vm.apps = JSON.parse(vm.apps);
        } catch (e) {
          vm.apps = [];
        }
      } else if (!vm.apps) {
        vm.apps = [];
      }
    });
    return result.rows;
  },
  
  async getAllVMs() {
    const result = await pool.query('SELECT * FROM virtual_machines ORDER BY created_at DESC');
    // Parse apps field for each VM
    result.rows.forEach(vm => {
      if (vm.apps && typeof vm.apps === 'string') {
        try {
          vm.apps = JSON.parse(vm.apps);
        } catch (e) {
          vm.apps = [];
        }
      } else if (!vm.apps) {
        vm.apps = [];
      }
    });
    return result.rows;
  },

  // Apps
  async getApp(id) {
    const result = await pool.query('SELECT * FROM applications WHERE id = $1', [id]);
    return result.rows[0];
  },
  
  async getAllApps() {
    const result = await pool.query('SELECT * FROM applications ORDER BY name');
    return result.rows;
  },

  // Deployments (in-memory for now)
  deployments,
  getDeployment: (id) => deployments.get(id),
  addDeployment: (deployment) => deployments.set(deployment.id, deployment),
  getDeploymentsByVM: (vmId) => Array.from(deployments.values()).filter(d => d.vmId === vmId),

  // Subscriptions (in-memory for now)
  subscriptions,
  getSubscription: (id) => subscriptions.get(id),
  getAllSubscriptions: () => Array.from(subscriptions.values()),

  // License Requirements (in-memory for now)
  licenseRequirements,
  getLicenseRequirement: (id) => licenseRequirements.get(id),
  addLicenseRequirement: (req) => licenseRequirements.set(req.id, req),
  deleteLicenseRequirement: (id) => licenseRequirements.delete(id),
  getAllLicenseRequirements: () => Array.from(licenseRequirements.values()),

  // License History (in-memory for now)
  licenseHistory,
  addLicenseHistory: (entry) => licenseHistory.unshift(entry),
  getLicenseHistory: () => licenseHistory,

  // Licenses (in-memory for now)
  licenses,
  getLicenseById: (id) => licenses.get(id),
  getLicenseByKey: (key) => Array.from(licenses.values()).find(l => l.key === key),
  addLicense: (license) => licenses.set(license.id, license),
  updateLicense: (id, license) => licenses.set(id, license),
  deleteLicense: (id) => licenses.delete(id),
  getAllLicenses: () => Array.from(licenses.values()),

  // User Requests (in-memory for now)
  userRequests,
  getUserRequest: (id) => userRequests.get(id),
  addUserRequest: (request) => userRequests.set(request.id, request),
  updateUserRequest: (id, request) => userRequests.set(id, request),
  deleteUserRequest: (id) => userRequests.delete(id),
  getUserRequestsByUser: (userId) => Array.from(userRequests.values()).filter(r => r.userId === userId),
  getAllUserRequests: () => Array.from(userRequests.values()),

  // User Subscriptions (shared with license routes)
  getUserSubscription(userId) {
    try {
      const licenseModule = require('../routes/license');
      const userSubscriptions = licenseModule.userSubscriptions;
      
      if (userSubscriptions && userSubscriptions.has(userId)) {
        return userSubscriptions.get(userId);
      }
      return { subscription_type: 'free', status: 'active' };
    } catch (error) {
      console.error('Error getting user subscription:', error);
      return { subscription_type: 'free', status: 'active' };
    }
  },
  
  async loadSubscriptionsFromDB() {
    try {
      const result = await pool.query('SELECT * FROM user_subscriptions');
      const licenseModule = require('../routes/license');
      const userSubscriptions = licenseModule.userSubscriptions;
      
      result.rows.forEach(row => {
        userSubscriptions.set(row.user_id, {
          subscription_type: row.subscription_type,
          type: row.subscription_type,
          status: row.status,
          start_date: row.start_date,
          end_date: row.end_date
        });
      });
      
      console.log(`💾 Loaded ${result.rows.length} subscriptions from database`);
    } catch (error) {
      console.error('Error loading subscriptions from DB:', error);
    }
  },
  
  async addUserSubscription(subscription) {
    try {
      const query = `
        INSERT INTO user_subscriptions (user_id, subscription_type, status, start_date, end_date)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;
      const result = await pool.query(query, [
        subscription.userId, subscription.type, subscription.status || 'active',
        subscription.startDate || new Date(), subscription.endDate
      ]);
      return result.rows[0];
    } catch (error) {
      console.error('Error adding user subscription:', error);
      return null;
    }
  },
  
  async updateUserSubscription(userId, subscription) {
    try {
      console.log(`🔄 DB: Updating subscription for user ${userId} to ${subscription.type}`);
      
      // Use UPSERT (INSERT ... ON CONFLICT) for PostgreSQL
      const upsertQuery = `
        INSERT INTO user_subscriptions (user_id, subscription_type, status, start_date, end_date)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (user_id) 
        DO UPDATE SET 
          subscription_type = EXCLUDED.subscription_type,
          status = EXCLUDED.status,
          end_date = EXCLUDED.end_date,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *
      `;
      
      const result = await pool.query(upsertQuery, [
        userId, 
        subscription.type, 
        subscription.status || 'active',
        subscription.startDate || new Date(), 
        subscription.endDate
      ]);
      
      console.log(`✅ DB: Subscription saved - ${userId} -> ${subscription.type}`);
      return result.rows[0];
      
    } catch (error) {
      console.error('❌ DB: Failed to save subscription:', error.message);
      throw error;
    }
  },

  // Chat History
  async addChatHistory(userId, userMessage, aiResponse, instanceId = null) {
    const query = `
      INSERT INTO chat_history (user_id, user_message, ai_response, instance_id)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const result = await pool.query(query, [userId, userMessage, aiResponse, instanceId]);
    return result.rows[0];
  },
  
  async getChatHistory(userId, instanceId = null) {
    let query, params;
    
    if (instanceId) {
      query = `
        SELECT user_message as user, ai_response as ai, timestamp
        FROM chat_history 
        WHERE user_id = $1 AND instance_id = $2
        ORDER BY timestamp ASC
        LIMIT 100
      `;
      params = [userId, instanceId];
    } else {
      query = `
        SELECT user_message as user, ai_response as ai, timestamp
        FROM chat_history 
        WHERE user_id = $1 AND instance_id IS NULL
        ORDER BY timestamp ASC
        LIMIT 100
      `;
      params = [userId];
    }
    
    const result = await pool.query(query, params);
    return result.rows;
  },
  
  async associateRecentChatWithInstance(userId, instanceId) {
    const query = `
      UPDATE chat_history 
      SET instance_id = $2
      WHERE user_id = $1 AND instance_id IS NULL
      AND id IN (
        SELECT id FROM chat_history 
        WHERE user_id = $1 AND instance_id IS NULL
        ORDER BY timestamp DESC 
        LIMIT 10
      )
    `;
    const result = await pool.query(query, [userId, instanceId]);
    console.log(`✅ Associated ${result.rowCount} chat messages with instance ${instanceId}`);
    return result.rowCount;
  },

  // Stats
  async getStats() {
    const userCount = await pool.query('SELECT COUNT(*) FROM users');
    const vmCount = await pool.query('SELECT COUNT(*) FROM virtual_machines');
    const appCount = await pool.query('SELECT COUNT(*) FROM applications');
    
    return {
      users: parseInt(userCount.rows[0].count),
      vms: parseInt(vmCount.rows[0].count),
      apps: parseInt(appCount.rows[0].count),
      deployments: deployments.size,
      subscriptions: subscriptions.size,
      requests: userRequests.size
    };
  }
};