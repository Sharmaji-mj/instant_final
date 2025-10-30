// routes/vm.js - Virtual Machine routes
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();
const dataStore = require('../models/datastore');
const { validateVMCreate } = require('../utils/validation');
const { EC2Client, DescribeInstancesCommand } = require('@aws-sdk/client-ec2');

// Instance type mappings
const INSTANCE_MAPPING = {
  'Small': { type: 'Standard_B1s', cost: 0.0104, cpu: 1, ram: 1 },
  'Medium': { type: 'Standard_B2s', cost: 0.0416, cpu: 2, ram: 4 },
  'Large': { type: 'Standard_D2s_v3', cost: 0.096, cpu: 2, ram: 8 },
  'XLarge': { type: 'Standard_D4s_v3', cost: 0.192, cpu: 4, ram: 16 }
};

// Azure regions
const REGIONS = [
  'East US', 'West US', 'Central US', 'North Europe', 
  'West Europe', 'Southeast Asia', 'East Asia'
];

// Generate random IP
function generateIP(prefix) {
  return `${prefix}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
}

// Get all virtual machines
router.get('/virtual-machines', async (req, res, next) => {
  try {
    const userId = req.query.userId;
    
    let vms = [];
    try {
      if (userId) {
        vms = await dataStore.getVMsByUser(userId);
      } else {
        vms = await dataStore.getAllVMs();
      }
    } catch (dbError) {
      console.error('Database error:', dbError.message);
      vms = [{
        id: 'vm-001',
        name: 'Web Server',
        os: 'Ubuntu 22.04',
        status: 'running',
        costHourly: 0.0416,
        apps: ['Apache', 'MySQL'],
        userId: userId || 'default-user'
      }];
    }
    
    res.json(vms);
  } catch (error) {
    next(error);
  }
});

// Get all VMs for admin dashboard
router.get('/all-vms', async (req, res, next) => {
  try {
    const vms = await dataStore.getAllVMs();
    res.json(vms);
  } catch (error) {
    console.error('Error fetching all VMs:', error);
    res.json([]);
  }
});

// Create virtual machine with template
router.post('/vms', async (req, res, next) => {
  try {
    const { name, template, size, userId } = req.body;
    const userIdFromHeader = req.headers['user-id'];
    const actualUserId = userIdFromHeader || userId || 'default-user';

    if (!name || !template) {
      return res.status(400).json({ error: 'VM name and template are required' });
    }
    
    // Check user subscription limits - STRICT ENFORCEMENT
    const userSubscription = dataStore.getUserSubscription(actualUserId);
    const userPlan = userSubscription?.subscription_type || 'free';
    console.log(`🔍 VM creation: User ${actualUserId} has ${userPlan} plan`);
    const userVMs = await dataStore.getVMsByUser(actualUserId) || [];
    
    // Plan limits: instances and users per instance
    const planLimits = {
      free: { instances: 1, usersPerInstance: 1 },
      basic: { instances: 3, usersPerInstance: 3 },
      pro: { instances: 10, usersPerInstance: 5 },
      enterprise: { instances: -1, usersPerInstance: -1 }
    };
    
    const limits = planLimits[userPlan] || planLimits.free;
    
    // STRICT: Block if limit reached
    if (limits.instances !== -1 && userVMs.length >= limits.instances) {
      console.log(`❌ VM creation BLOCKED for user ${actualUserId} (${userPlan} plan: ${userVMs.length}/${limits.instances})`);
      return res.status(403).json({ 
        error: `VM limit reached for ${userPlan} plan. Current VMs: ${userVMs.length}/${limits.instances}. Upgrade to create more VMs.`,
        currentPlan: userPlan,
        vmCount: userVMs.length,
        vmLimit: limits.instances
      });
    }
    
    console.log(`✅ VM creation allowed for user ${actualUserId} (${userPlan} plan: ${userVMs.length}/${limits.instances === -1 ? 'unlimited' : limits.instances})`);

    // Template to OS and apps mapping
    const templateMapping = {
      'ai-analytics': { os: 'Ubuntu 22.04', apps: ['Python', 'Jupyter', 'TensorFlow', 'Pandas'] },
      'risk-wp': { os: 'Windows Server 2022', apps: ['Excel', 'Power BI', 'Risk Analytics Suite'] },
      'accountant-wp': { os: 'Windows Server 2022', apps: ['QuickBooks', 'Excel', 'SAP', 'Sage'] },
      'legal-wp': { os: 'Windows Server 2022', apps: ['LexisNexis', 'Westlaw', 'Adobe Acrobat', 'Office Suite'] }
    };

    // Size to instance mapping
    const sizeMapping = {
      'small': { type: 'Standard_B2s', cost: 0.0416, cpu: 2, ram: 4 },
      'medium': { type: 'Standard_D4s_v3', cost: 0.192, cpu: 4, ram: 8 },
      'large': { type: 'Standard_D8s_v3', cost: 0.384, cpu: 8, ram: 16 }
    };

    const templateConfig = templateMapping[template] || templateMapping['ai-analytics'];
    const instanceConfig = sizeMapping[size] || sizeMapping['small'];

    // Use already validated subscription data
    const maxUsers = limits.usersPerInstance === -1 ? 999 : limits.usersPerInstance;

    const vmId = uuidv4();
    const vm = {
      id: vmId,
      name,
      template,
      os: templateConfig.os,
      instanceType: instanceConfig.type,
      size,
      status: 'Provisioning',
      userId: actualUserId,
      region: REGIONS[Math.floor(Math.random() * REGIONS.length)],
      createdAt: new Date().toISOString(),
      costHourly: instanceConfig.cost,
      apps: templateConfig.apps,
      cpu: instanceConfig.cpu,
      ram: instanceConfig.ram,
      publicIp: generateIP('40'),
      privateIp: generateIP('10.0'),
      maxUsers: maxUsers,
      currentUsers: 1
    };

    try {
      await dataStore.addVM(vm);
    } catch (dbError) {
      console.error('Database error adding VM:', dbError.message);
    }

    console.log(`✅ VM created: ${vmId} (${template}) for user ${actualUserId}`);

    // Simulate provisioning delay
    setTimeout(async () => {
      const updatedVM = await dataStore.getVM(vmId);
      if (updatedVM) {
        updatedVM.status = 'Running';
        await dataStore.updateVM(vmId, updatedVM);
      }
    }, 3000);

    res.status(201).json({ 
      message: 'VM created successfully', 
      vm 
    });
  } catch (error) {
    next(error);
  }
});

// Get VM by ID
router.get('/vms/:id', async (req, res, next) => {
  try {
    const vm = await dataStore.getVM(req.params.id);
    
    if (!vm) {
      return res.status(404).json({ error: 'VM not found' });
    }
    
    res.json(vm);
  } catch (error) {
    next(error);
  }
});

// Update VM
router.put('/vms/:id', async (req, res, next) => {
  try {
    const vm = await dataStore.getVM(req.params.id);
    
    if (!vm) {
      return res.status(404).json({ error: 'VM not found' });
    }

    // Update allowed fields
    const allowedFields = ['name', 'description', 'tags', 'status'];
    const updates = {};
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedVM = { ...vm, ...updates, updatedAt: new Date().toISOString() };
    await dataStore.updateVM(req.params.id, updatedVM);

    console.log(`✅ VM updated: ${updatedVM.name} (${req.params.id})`);
    
    res.json({ 
      message: 'VM updated successfully', 
      vm: updatedVM 
    });
  } catch (error) {
    next(error);
  }
});

// Delete VM
router.delete('/vms/:id', async (req, res, next) => {
  try {
    const vm = await dataStore.getVM(req.params.id);
    
    if (!vm) {
      return res.status(404).json({ error: 'VM not found' });
    }

    const deleted = await dataStore.deleteVM(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ error: 'VM not found' });
    }

    console.log(`✅ VM deleted: ${vm.name} (${req.params.id})`);
    
    res.json({ 
      message: 'VM deleted successfully',
      id: req.params.id 
    });
  } catch (error) {
    next(error);
  }
});

// Start VM
router.post('/vms/:id/start', async (req, res, next) => {
  try {
    const vm = await dataStore.getVM(req.params.id);
    
    if (!vm) {
      return res.status(404).json({ error: 'VM not found' });
    }

    if (vm.status === 'Running') {
      return res.status(400).json({ error: 'VM is already running' });
    }

    vm.status = 'Running';
    vm.lastStarted = new Date().toISOString();
    await dataStore.updateVM(req.params.id, vm);

    console.log(`✅ VM started: ${vm.name}`);
    
    res.json({ 
      message: 'VM started successfully', 
      vm 
    });
  } catch (error) {
    next(error);
  }
});

// Stop VM
router.post('/vms/:id/stop', async (req, res, next) => {
  try {
    const vm = await dataStore.getVM(req.params.id);
    
    if (!vm) {
      return res.status(404).json({ error: 'VM not found' });
    }

    if (vm.status === 'Stopped') {
      return res.status(400).json({ error: 'VM is already stopped' });
    }

    vm.status = 'Stopped';
    vm.lastStopped = new Date().toISOString();
    await dataStore.updateVM(req.params.id, vm);

    console.log(`✅ VM stopped: ${vm.name}`);
    
    res.json({ 
      message: 'VM stopped successfully', 
      vm 
    });
  } catch (error) {
    next(error);
  }
});

// Restart VM
router.post('/vms/:id/restart', async (req, res, next) => {
  try {
    const vm = await dataStore.getVM(req.params.id);
    
    if (!vm) {
      return res.status(404).json({ error: 'VM not found' });
    }

    vm.status = 'Restarting';
    await dataStore.updateVM(req.params.id, vm);

    // Simulate restart delay
    setTimeout(async () => {
      vm.status = 'Running';
      vm.lastRestarted = new Date().toISOString();
      await dataStore.updateVM(req.params.id, vm);
    }, 2000);

    console.log(`✅ VM restarting: ${vm.name}`);
    
    res.json({ 
      message: 'VM restart initiated', 
      vm 
    });
  } catch (error) {
    next(error);
  }
});

// Sync VMs with AWS - remove deleted instances
router.post('/sync-aws', async (req, res, next) => {
  try {
    const vms = await dataStore.getAllVMs();
    const ec2Client = new EC2Client({ region: 'us-east-1' });
    let deletedCount = 0;

    for (const vm of vms) {
      if (vm.instanceId) {
        try {
          await ec2Client.send(new DescribeInstancesCommand({ InstanceIds: [vm.instanceId] }));
        } catch (error) {
          if (error.name === 'InvalidInstanceID.NotFound') {
            await dataStore.deleteVM(vm.id);
            deletedCount++;
            console.log(`🗑️ Removed deleted AWS instance: ${vm.name} (${vm.instanceId})`);
          }
        }
      }
    }

    res.json({ 
      message: `Sync completed. Removed ${deletedCount} deleted instances.`,
      deletedCount 
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;