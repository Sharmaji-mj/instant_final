const express = require('express');
const router = express.Router();
const datastore = require('../models/datastore');

// Middleware to check if user is admin (customize based on your auth)
const isAdmin = (req, res, next) => {
  // TODO: Implement your admin authentication logic
  // Example: if (req.user && req.user.role === 'admin') {
  //   next();
  // } else {
  //   res.status(403).json({ error: 'Admin access required' });
  // }
  next(); // Allow all for now - CHANGE THIS IN PRODUCTION
};

// Apply admin middleware to all routes
// router.use(isAdmin);

// GET /admin - Admin dashboard
router.get('/', (req, res) => {
  res.json({
    message: 'Admin Dashboard',
    status: 'active'
  });
});

// GET /admin/users - Get all users
router.get('/users', async (req, res) => {
  try {
    // TODO: Implement user fetching logic
    res.json({
      users: [],
      message: 'Users endpoint - implement your logic here'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /admin/applications - Get all applications
router.get('/applications', async (req, res) => {
  try {
    const applications = datastore.getAllApplications();
    res.json({
      applications,
      count: applications.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /admin/subscriptions - Get all subscriptions
router.get('/subscriptions', async (req, res) => {
  try {
    const subscriptions = datastore.getAllSubscriptions();
    res.json({
      subscriptions,
      count: subscriptions.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /admin/application/:id - Delete an application
router.delete('/application/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // TODO: Implement delete logic
    res.json({
      message: `Application ${id} deleted`,
      success: true
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /admin/application/:id - Update an application
router.put('/application/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    // TODO: Implement update logic
    res.json({
      message: `Application ${id} updated`,
      success: true,
      data: updateData
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /admin/stats - Get system statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = {
      totalApplications: datastore.getAllApplications().length,
      totalSubscriptions: datastore.getAllSubscriptions().length,
      timestamp: new Date().toISOString()
    };
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /admin/reset - Reset data (use with caution)
router.post('/reset', async (req, res) => {
  try {
    // TODO: Implement data reset logic
    res.json({
      message: 'Data reset - implement your logic here',
      warning: 'This should be protected in production'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;