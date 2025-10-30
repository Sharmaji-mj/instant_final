const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();
const dataStore = require('../models/datastore');

// In-memory storage for notification read states and user subscriptions
const notificationStates = new Map();
const userSubscriptions = new Map();

// Subscription types and their limits
const SUBSCRIPTION_TYPES = {
  'free': { vmLimit: 1, storageLimit: 50, daysWarning: [5, 3, 1], trialDays: 14, costAfterTrial: 12.26 },
  'trial': { vmLimit: 3, storageLimit: 100, daysWarning: [7, 3, 1] },
  'pro': { vmLimit: 10, storageLimit: 500, daysWarning: [30, 7, 3, 1] },
  'enterprise': { vmLimit: -1, storageLimit: -1, daysWarning: [30, 7, 3, 1] }
};

// Get user notifications
router.get('/notifications/:userId', async (req, res, next) => {
  try {
    const userId = req.params.userId;
    const now = new Date();
    const notifications = [];
    
    // Get user subscription from storage or default to free trial
    const userSubscription = userSubscriptions.get(userId) || { type: 'free', startDate: new Date(), status: 'active' };
    const userPlan = userSubscription.type;
    const subscriptionStartDate = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000); // 10 days ago
    const trialEndDate = new Date(subscriptionStartDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    const daysUntilExpiry = Math.ceil((trialEndDate - now) / (1000 * 60 * 60 * 24));
    
    // Free trial ending notifications (5, 3, 1 days before)
    if (userPlan === 'free') {
      if (daysUntilExpiry === 5) {
        notifications.push({
          id: uuidv4(),
          type: 'subscription',
          severity: 'warning',
          title: 'Free Trial Ending in 5 Days',
          message: `Your 14-day free trial ends in 5 days. After trial ends, you'll be charged $12.26/month. Upgrade to a paid plan or cancel to avoid charges.`,
          timestamp: new Date(now.getTime() - 1 * 60 * 60 * 1000),
          read: false
        });
      }
      
      if (daysUntilExpiry === 3) {
        notifications.push({
          id: uuidv4(),
          type: 'subscription',
          severity: 'warning',
          title: 'Free Trial Ending in 3 Days',
          message: `Your free trial expires in 3 days! Upgrade now to continue using Cloud AI Assistant without interruption.`,
          timestamp: new Date(now.getTime() - 30 * 60 * 1000),
          read: false
        });
      }
      
      if (daysUntilExpiry === 1) {
        notifications.push({
          id: uuidv4(),
          type: 'subscription',
          severity: 'critical',
          title: 'Free Trial Ends Tomorrow!',
          message: `Your free trial ends tomorrow. You'll be charged $12.26/month starting tomorrow. Upgrade or cancel now.`,
          timestamp: new Date(now.getTime() - 15 * 60 * 1000),
          read: false
        });
      }
    }
    
    // Welcome notification for new users
    const welcomeId = 'welcome-' + userId;
    notifications.push({
      id: welcomeId,
      type: 'info',
      severity: 'info',
      title: 'Welcome to Cloud AI Assistant!',
      message: 'Your 14-day free trial is active. Create your first VM instance and explore our features. Note: Chat Assistant requires a paid subscription.',
      timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      read: notificationStates.get(welcomeId) || false
    });
    
    // Chat assistant restriction notification for free users
    if (userPlan === 'free') {
      const chatId = 'chat-restriction-' + userId;
      notifications.push({
        id: chatId,
        type: 'subscription',
        severity: 'info',
        title: 'Chat Assistant Not Available',
        message: 'Chat Assistant is only available with Basic ($30.37/month), Pro ($70.08/month), or Enterprise plans. Upgrade to access AI-powered VM management.',
        timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000),
        read: notificationStates.get(chatId) || false
      });
    }
    
    // VM limit warning for free users
    if (userPlan === 'free') {
      const vmLimitId = 'vm-limit-' + userId;
      notifications.push({
        id: vmLimitId,
        type: 'resource',
        severity: 'info',
        title: 'VM Instance Limit - Free Trial',
        message: 'You can create 1 VM instance with your free trial. Upgrade to Basic (3 VMs), Pro (10 VMs), or Enterprise (unlimited) for more capacity.',
        timestamp: new Date(now.getTime() - 6 * 60 * 60 * 1000),
        read: notificationStates.get(vmLimitId) || false
      });
    }
    
    // Cost tracking notification
    const costId = 'cost-tracking-' + userId;
    notifications.push({
      id: costId,
      type: 'cost',
      severity: 'info',
      title: 'Track Your Usage',
      message: 'Visit the Cost Tracker to monitor your VM usage and estimated charges. Stay informed about your spending.',
      timestamp: new Date(now.getTime() - 18 * 60 * 60 * 1000),
      read: notificationStates.get(costId) || false
    });
    
    // Sort notifications by timestamp (newest first)
    notifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    res.json(notifications);
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.json([]);
  }
});

// Mark notification as read
router.put('/notifications/:notificationId/read', (req, res) => {
  const notificationId = req.params.notificationId;
  notificationStates.set(notificationId, true);
  res.json({ success: true });
});

// Mark all notifications as read
router.put('/notifications/:userId/mark-all-read', (req, res) => {
  const userId = req.params.userId;
  // Mark common notification IDs as read for this user
  const commonIds = [
    'welcome-' + userId,
    'chat-restriction-' + userId,
    'vm-limit-' + userId,
    'cost-tracking-' + userId
  ];
  commonIds.forEach(id => notificationStates.set(id, true));
  res.json({ success: true });
});

// Delete notification
router.delete('/notifications/:notificationId', (req, res) => {
  res.json({ success: true });
});

// Admin routes
router.get('/admin/alerts', (req, res) => {
  const mockAlerts = [
    {
      userId: 'USR123',
      userName: 'John Doe',
      alertType: 'cost',
      currentCost: 45.50,
      threshold: 50.00,
      status: 'pending',
      autoAlert: true
    }
  ];
  res.json(mockAlerts);
});

router.get('/admin/alert-stats', (req, res) => {
  res.json({
    highCostUsers: 3,
    resourceAlerts: 5,
    pendingAlerts: 2
  });
});

router.post('/admin/send-alert', (req, res) => {
  res.json({ success: true });
});

// Background job to check subscriptions (would run periodically)
function checkSubscriptionExpiry() {
  // This would be called by a cron job or scheduler
  console.log('Checking subscription expiry...');
}

// Get user subscription
router.get('/user-subscription/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const userSubscription = await dataStore.getUserSubscription(userId);
    
    const subscription = {
      subscription_type: userSubscription.subscription_type || 'free',
      type: userSubscription.subscription_type || 'free',
      expiryDate: userSubscription.end_date || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      startDate: userSubscription.start_date || new Date(),
      status: userSubscription.status || 'active',
      features: {
        vmLimit: userSubscription.subscription_type === 'enterprise' ? -1 : userSubscription.subscription_type === 'pro' ? 10 : userSubscription.subscription_type === 'basic' ? 3 : 1,
        chatAssistant: ['basic', 'pro', 'enterprise'].includes(userSubscription.subscription_type),
        support: userSubscription.subscription_type === 'enterprise' ? '24/7' : userSubscription.subscription_type === 'pro' ? 'priority' : 'basic'
      }
    };
    
    res.json(subscription);
  } catch (error) {
    res.json({ subscription_type: 'free', type: 'free', features: { vmLimit: 1, chatAssistant: false, support: 'basic' } });
  }
});

// Update user subscription
router.post('/update-subscription', async (req, res) => {
  try {
    const { userId, planType } = req.body;
    console.log(`📝 Subscription update request: userId=${userId}, planType=${planType}`);
    
    if (!userId || !planType) {
      return res.status(400).json({ success: false, message: 'Missing userId or planType' });
    }
    
    let expiryDate;
    if (planType === 'free') {
      expiryDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    } else {
      expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }
    
    const subscription = {
      userId: userId,
      type: planType,
      startDate: new Date(),
      endDate: expiryDate,
      status: 'active'
    };
    
    console.log(`📝 Subscription object:`, subscription);
    
    // Check if user already has a subscription
    const existingSubscription = await dataStore.getUserSubscription(userId);
    console.log(`📝 Existing subscription:`, existingSubscription);
    
    let result;
    if (existingSubscription && existingSubscription.subscription_type && existingSubscription.subscription_type !== 'free') {
      // Update existing subscription
      console.log(`📝 Updating existing subscription`);
      result = await dataStore.updateUserSubscription(userId, subscription);
    } else {
      // Add new subscription
      console.log(`📝 Adding new subscription`);
      result = await dataStore.addUserSubscription(subscription);
    }
    
    console.log(`✅ Subscription result:`, result);
    
    res.json({
      success: true,
      message: planType === 'free' ? 'Started 14-day free trial' : `Successfully updated to ${planType} plan`,
      subscription: result
    });
  } catch (error) {
    console.error('❌ Error updating subscription:', error);
    res.status(500).json({ success: false, message: 'Failed to update subscription', error: error.message });
  }
});

// Check chat access based on subscription
router.get('/chat-access/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const userSubscription = await dataStore.getUserSubscription(userId);
    const subscriptionType = userSubscription.subscription_type || 'free';
    const hasAccess = ['basic', 'pro', 'enterprise'].includes(subscriptionType);
    
    res.json({
      hasAccess,
      subscription: subscriptionType,
      message: hasAccess ? 'Chat Assistant available' : 'Upgrade to Basic, Pro, or Enterprise to access Chat Assistant'
    });
  } catch (error) {
    res.json({
      hasAccess: false,
      subscription: 'free',
      message: 'Upgrade to Basic, Pro, or Enterprise to access Chat Assistant'
    });
  }
});

module.exports = router;