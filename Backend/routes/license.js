const express = require('express');
const router = express.Router();
const datastore = require('../models/datastore');
const pool = require('../config/database');
const fs = require('fs');
const path = require('path');

// File-based storage for subscriptions
const SUBSCRIPTIONS_FILE = path.join(__dirname, '../data/subscriptions.json');

// Ensure data directory exists
const dataDir = path.dirname(SUBSCRIPTIONS_FILE);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Load subscriptions from file
function loadSubscriptionsFromFile() {
  try {
    if (fs.existsSync(SUBSCRIPTIONS_FILE)) {
      const data = fs.readFileSync(SUBSCRIPTIONS_FILE, 'utf8');
      const subscriptions = JSON.parse(data);
      Object.entries(subscriptions).forEach(([userId, subscription]) => {
        userSubscriptions.set(userId, subscription);
      });
      console.log(`📁 Loaded ${Object.keys(subscriptions).length} subscriptions from file`);
    }
  } catch (error) {
    console.error('Error loading subscriptions from file:', error);
  }
}

// Save subscriptions to file
function saveSubscriptionsToFile() {
  try {
    const subscriptions = {};
    userSubscriptions.forEach((subscription, userId) => {
      subscriptions[userId] = subscription;
    });
    fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify(subscriptions, null, 2));
    console.log(`📁 Saved ${Object.keys(subscriptions).length} subscriptions to file`);
    return true;
  } catch (error) {
    console.error('Error saving subscriptions to file:', error);
    return false;
  }
}

// Load subscriptions on startup
loadSubscriptionsFromFile();

// In-memory fallback for subscriptions
const userSubscriptions = new Map();



// GET /licenses - Get all licenses
router.get('/licenses', async (req, res) => {
  try {
    const licenses = datastore.getAllLicenses ? datastore.getAllLicenses() : [];
    res.json({
      licenses,
      count: licenses.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /license/:id - Get a specific license
router.get('/license/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const license = datastore.getLicenseById ? datastore.getLicenseById(id) : null;
    
    if (!license) {
      return res.status(404).json({ error: 'License not found' });
    }
    
    res.json(license);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /license - Create a new license
router.post('/', async (req, res) => {
  try {
    const licenseData = req.body;
    
    // Validate required fields
    if (!licenseData.key || !licenseData.type) {
      return res.status(400).json({ 
        error: 'Missing required fields: key and type' 
      });
    }
    
    const newLicense = {
      id: Date.now().toString(),
      key: licenseData.key,
      type: licenseData.type,
      status: licenseData.status || 'active',
      createdAt: new Date().toISOString(),
      expiresAt: licenseData.expiresAt || null,
      ...licenseData
    };
    
    if (datastore.addLicense) {
      datastore.addLicense(newLicense);
    }
    
    res.status(201).json({
      message: 'License created successfully',
      license: newLicense
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /license/:id - Update a license
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const existingLicense = datastore.getLicenseById ? datastore.getLicenseById(id) : null;
    
    if (!existingLicense) {
      return res.status(404).json({ error: 'License not found' });
    }
    
    const updatedLicense = {
      ...existingLicense,
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    
    if (datastore.updateLicense) {
      datastore.updateLicense(id, updatedLicense);
    }
    
    res.json({
      message: 'License updated successfully',
      license: updatedLicense
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /license/:id - Delete a license
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const existingLicense = datastore.getLicenseById ? datastore.getLicenseById(id) : null;
    
    if (!existingLicense) {
      return res.status(404).json({ error: 'License not found' });
    }
    
    if (datastore.deleteLicense) {
      datastore.deleteLicense(id);
    }
    
    res.json({
      message: 'License deleted successfully',
      id
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /license/validate - Validate a license key
router.post('/validate', async (req, res) => {
  try {
    const { key } = req.body;
    
    if (!key) {
      return res.status(400).json({ error: 'License key is required' });
    }
    
    const license = datastore.getLicenseByKey ? datastore.getLicenseByKey(key) : null;
    
    if (!license) {
      return res.status(404).json({ 
        valid: false,
        error: 'Invalid license key' 
      });
    }
    
    // Check if license is expired
    const isExpired = license.expiresAt && new Date(license.expiresAt) < new Date();
    const isActive = license.status === 'active';
    
    res.json({
      valid: isActive && !isExpired,
      license: {
        type: license.type,
        status: license.status,
        expiresAt: license.expiresAt,
        isExpired
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /license/stats - Get license statistics
router.get('/stats/summary', async (req, res) => {
  try {
    const licenses = datastore.getAllLicenses ? datastore.getAllLicenses() : [];
    
    const stats = {
      total: licenses.length,
      active: licenses.filter(l => l.status === 'active').length,
      expired: licenses.filter(l => {
        return l.expiresAt && new Date(l.expiresAt) < new Date();
      }).length,
      byType: {}
    };
    
    // Count by type
    licenses.forEach(license => {
      stats.byType[license.type] = (stats.byType[license.type] || 0) + 1;
    });
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Account status
router.get('/account-status', (req, res) => {
  res.json({ connected: false, accountType: 'Demo' });
});

// License requirements  
router.get('/license-requirements', (req, res) => {
  res.json([]);
});

// Subscriptions
router.get('/subscriptions', (req, res) => {
  res.json(datastore.getAllSubscriptions());
});

// License history
router.get('/license-history', (req, res) => {
  res.json([]);
});

// Activate license
router.post('/activate-license', (req, res) => {
  res.json({ success: true });
});

// Connect account
router.post('/connect-account', (req, res) => {
  res.json({ success: true, message: 'Account connected' });
});

// Get subscription plans
router.get('/subscription-plans', (req, res) => {
  const plans = [
    {
      type: 'free',
      name: 'Free/Trial',
      price: 0,
      features: [
        { name: '1 VM Instance', included: true },
        { name: 'Chat Assistant (1 Day)', included: true },
        { name: 'Basic Support', included: true }
      ]
    },
    {
      type: 'basic',
      name: 'Basic',
      price: 30.37,
      features: [
        { name: '3 VM Instances', included: true },
        { name: 'Chat Assistant', included: true },
        { name: 'Email Support', included: true }
      ]
    },
    {
      type: 'pro',
      name: 'Pro',
      price: 29,
      popular: true,
      features: [
        { name: '10 VM Instances', included: true },
        { name: 'Chat Assistant', included: true },
        { name: 'Priority Support', included: true }
      ]
    },
    {
      type: 'enterprise',
      name: 'Enterprise',
      price: 'Pay as you go',
      features: [
        { name: 'Unlimited VMs', included: true },
        { name: 'Chat Assistant', included: true },
        { name: '24/7 Support', included: true }
      ]
    }
  ];
  res.json(plans);
});

// Get subscription tiers for management table
router.get('/subscription-tiers', (req, res) => {
  const tiers = [
    {
      tier: 'Free',
      type: 't2.micro',
      maxInstances: 1,
      maxInstancesPerUser: 1,
      costPerHour: 0.0000,
      costPerMonth: 0
    },
    {
      tier: 'Basic',
      type: 't2.medium,t3.small',
      maxInstances: 3,
      maxInstancesPerUser: 3,
      costPerHour: 0.0416,
      costPerMonth: 30.37
    },
    
    {
      tier: 'Pro',
      type: 't3.large',
      maxInstances: 10,
      maxInstancesPerUser: 5,
      costPerHour: 0.096,
      costPerMonth: 70.08
    },
    {
      tier: 'Enterprise',
      type: 'Custom',
      maxInstances: 'Unlimited',
      maxInstancesPerUser: 'Unlimited',
      costPerHour: 'Pay as you go',
      costPerMonth: 'Pay as you go'
    }
  ];
  res.json(tiers);
});

// Update user subscription
router.post('/update-subscription', async (req, res) => {
  try {
    const { userId, planType } = req.body;
    console.log(`📝 SUBSCRIPTION UPDATE: ${userId} -> ${planType}`);
    
    if (!userId || !planType) {
      return res.status(400).json({ success: false, message: 'Missing userId or planType' });
    }
    
    const expiryDate = planType === 'free' 
      ? new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    
    const subscription = {
      userId: userId,
      type: planType,
      startDate: new Date(),
      endDate: expiryDate,
      status: 'active'
    };
    
    // Store in memory immediately
    const subscriptionData = {
      subscription_type: planType,
      type: planType,
      status: 'active',
      start_date: new Date(),
      end_date: expiryDate
    };
    
    userSubscriptions.set(userId, subscriptionData);
    
    // Save to file immediately
    const fileSaved = saveSubscriptionsToFile();
    
    console.log(`📁 File saved: ${fileSaved}`);
    
    console.log(`✅ SUBSCRIPTION UPDATED: ${userId} -> ${planType} (DB: ${dbSaved})`);
    
    res.json({
      success: true,
      message: `Successfully updated to ${planType} plan`,
      subscription: subscriptionData,
      subscription_type: planType,
      fileSaved: fileSaved
    });
  } catch (error) {
    console.error('❌ Error updating subscription:', error);
    res.status(500).json({ success: false, message: 'Failed to update subscription' });
  }
});

// Get user subscription
router.get('/user-subscription/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    console.log(`🔍 GET SUBSCRIPTION: ${userId}`);
    
    // Check memory first
    let subscription = userSubscriptions.get(userId);
    console.log(`💾 Memory result:`, subscription);
    
    // If not in memory, reload from file
    if (!subscription) {
      loadSubscriptionsFromFile();
      subscription = userSubscriptions.get(userId);
      if (subscription) {
        console.log(`📁 Loaded from file: ${subscription.subscription_type}`);
      }
    }
    
    // Default to free if not found
    const finalSubscription = subscription || { subscription_type: 'free', status: 'active' };
    console.log(`✅ RETURNING: ${finalSubscription.subscription_type}`);
    
    res.json({
      subscription_type: finalSubscription.subscription_type,
      type: finalSubscription.subscription_type,
      status: finalSubscription.status || 'active',
      start_date: finalSubscription.start_date || new Date(),
      end_date: finalSubscription.end_date
    });
  } catch (error) {
    console.error(`❌ Error:`, error);
    res.json({ subscription_type: 'free', type: 'free', status: 'active' });
  }
});

// Debug endpoint to check memory state
router.get('/debug-memory/:userId', (req, res) => {
  const userId = req.params.userId;
  const memoryData = userSubscriptions.get(userId);
  const allMemoryData = Array.from(userSubscriptions.entries());
  
  res.json({
    userId: userId,
    userSubscription: memoryData,
    allSubscriptions: allMemoryData,
    memorySize: userSubscriptions.size
  });
});

// Test database connection and create user if needed
router.get('/test-db/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Check if user exists, create if not
    const userCheck = await pool.query('SELECT user_id FROM users WHERE user_id = $1', [userId]);
    if (userCheck.rows.length === 0) {
      console.log(`Creating user ${userId}`);
      await pool.query(
        'INSERT INTO users (user_id, username, name, email, password) VALUES ($1, $2, $3, $4, $5)',
        [userId, userId, `User ${userId}`, `${userId}@example.com`, 'defaultpass']
      );
    }
    
    // Test subscription update
    const testSubscription = {
      userId: userId,
      type: 'basic',
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'active'
    };
    
    const result = await datastore.updateUserSubscription(userId, testSubscription);
    
    res.json({
      success: true,
      message: 'Database test successful',
      result: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database test failed',
      error: error.message
    });
  }
});

// Test database tables
router.get('/test-tables', async (req, res) => {
  try {
    // Check if tables exist
    const tablesQuery = `
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name IN ('users', 'user_subscriptions')
    `;
    const tables = await pool.query(tablesQuery);
    
    // Check user_subscriptions structure
    const columnsQuery = `
      SELECT column_name, data_type FROM information_schema.columns 
      WHERE table_name = 'user_subscriptions'
    `;
    const columns = await pool.query(columnsQuery);
    
    // Count existing subscriptions
    const countQuery = 'SELECT COUNT(*) FROM user_subscriptions';
    const count = await pool.query(countQuery);
    
    res.json({
      success: true,
      tables: tables.rows,
      columns: columns.rows,
      subscriptionCount: count.rows[0].count
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Force create subscription for testing
router.post('/force-subscription', async (req, res) => {
  try {
    const { userId, planType } = req.body;
    
    // Create user if not exists
    await pool.query(
      `INSERT INTO users (user_id, username, name, email, password) 
       VALUES ($1, $2, $3, $4, $5) 
       ON CONFLICT (user_id) DO NOTHING`,
      [userId, userId, `User ${userId}`, `${userId}@example.com`, 'defaultpass']
    );
    
    // Create/update subscription
    const result = await pool.query(
      `INSERT INTO user_subscriptions (user_id, subscription_type, status) 
       VALUES ($1, $2, 'active') 
       ON CONFLICT (user_id) 
       DO UPDATE SET subscription_type = EXCLUDED.subscription_type, updated_at = CURRENT_TIMESTAMP 
       RETURNING *`,
      [userId, planType]
    );
    
    res.json({ success: true, subscription: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
module.exports.userSubscriptions = userSubscriptions;