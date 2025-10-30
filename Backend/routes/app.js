// routes/app.js - Application Store routes
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();
const dataStore = require('../models/datastore');

// Get all apps
router.get('/apps', (req, res, next) => {
  try {
    const category = req.query.category;
    let apps = dataStore.getAllApps();
    
    // Filter by category if provided
    if (category && category !== 'all') {
      apps = apps.filter(app => app.category.toLowerCase() === category.toLowerCase());
    }
    
    res.json(apps);
  } catch (error) {
    next(error);
  }
});

// Get app by ID
router.get('/apps/:id', (req, res, next) => {
  try {
    const app = dataStore.getApp(req.params.id);
    
    if (!app) {
      return res.status(404).json({ error: 'Application not found' });
    }
    
    res.json(app);
  } catch (error) {
    next(error);
  }
});

// Deploy app to VM
router.post('/deploy', (req, res, next) => {
  try {
    const { appId, vmId, appName } = req.body;

    // Validate input
    if (!appId || !vmId || !appName) {
      return res.status(400).json({ 
        error: 'Missing required fields: appId, vmId, appName' 
      });
    }

    const app = dataStore.getApp(appId);
    const vm = dataStore.getVM(vmId);

    if (!app) {
      return res.status(404).json({ error: 'Application not found' });
    }

    if (!vm) {
      return res.status(404).json({ error: 'Virtual machine not found' });
    }

    // Check if VM is running
    if (vm.status !== 'Running') {
      return res.status(400).json({ 
        error: 'VM must be running to deploy applications' 
      });
    }

    // Create deployment
    const deploymentId = uuidv4();
    const deployment = {
      id: deploymentId,
      appId,
      vmId,
      appName,
      appVersion: app.version || '1.0.0',
      status: 'Deployed',
      deployedAt: new Date().toISOString(),
      deployedBy: req.body.userId || 'system'
    };

    dataStore.addDeployment(deployment);

    console.log(`✅ App deployed: ${appName} to VM ${vm.name}`);

    res.json({
      message: `Successfully deployed ${appName} to ${vm.name}`,
      deployment
    });
  } catch (error) {
    next(error);
  }
});

// Get deployments for a VM
router.get('/deployments/vm/:vmId', (req, res, next) => {
  try {
    const deployments = dataStore.getDeploymentsByVM(req.params.vmId);
    res.json(deployments);
  } catch (error) {
    next(error);
  }
});

// Get all deployments
router.get('/deployments', (req, res, next) => {
  try {
    const deployments = Array.from(dataStore.deployments.values());
    res.json(deployments);
  } catch (error) {
    next(error);
  }
});

module.exports = router;