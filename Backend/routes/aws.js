const express = require('express');
const router = express.Router();
const dataStore = require('../models/datastore');
const { launchInstance } = require('../aws/ec2');
const { EC2Client, StartInstancesCommand, StopInstancesCommand, TerminateInstancesCommand, DescribeInstancesCommand } = require('@aws-sdk/client-ec2');

router.post('/launch', async (req, res) => {
  try {
    const { name, os, size, region, storageGb, instanceType, userId } = req.body;
    const SIZE_TO_INSTANCE = { Small: 't3.large', Medium: 'm6i.large', Large: 'm6i.2xlarge' };
    const chosenType = instanceType || SIZE_TO_INSTANCE[size] || 't3.large';

    const vm = await launchInstance({
      name: name || `vm-${Date.now()}`,
      os,
      instanceType: chosenType,
      region: region || 'us-east-1',
      storageGb: storageGb || 50
    });

    const dbVM = {
      id: vm.instanceId,
      name: vm.name,
      userId: userId,
      status: 'Running',
      os: vm.os,
      instanceType: vm.instanceType,
      size: size || 'Small',
      region: vm.region,
      publicIp: vm.publicIp,
      cpu: chosenType.includes('2xlarge') ? 8 : chosenType.includes('large') ? 2 : 1,
      ram: chosenType.includes('2xlarge') ? 16 : chosenType.includes('large') ? 8 : 4,
      storage: storageGb || 50,
      costHourly: 0.05,
      apps: [],
      createdAt: new Date().toISOString()
    };

    await dataStore.addVM(dbVM);
    console.log(`✅ VM saved to database: ${vm.instanceId}`);
    
    res.json({ success: true, vm });
  } catch (err) {
    console.error('🚨 Launch error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Start instance - AWS + database
router.post('/start/:instanceId', async (req, res) => {
  try {
    const { instanceId } = req.params;
    
    if (instanceId.startsWith('i-')) {
      const client = new EC2Client({ region: process.env.AWS_REGION || 'us-east-1' });
      await client.send(new StartInstancesCommand({ InstanceIds: [instanceId] }));
      console.log(`✅ AWS instance started: ${instanceId}`);
    }
    
    const vm = await dataStore.getVM(instanceId);
    if (vm) {
      vm.status = 'Running';
      await dataStore.updateVM(instanceId, vm);
    }
    
    res.json({ message: 'Instance started', instanceId });
  } catch (err) {
    console.error('❌ Start error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Stop instance - AWS + database
router.post('/stop/:instanceId', async (req, res) => {
  try {
    const { instanceId } = req.params;
    
    if (instanceId.startsWith('i-')) {
      const client = new EC2Client({ region: process.env.AWS_REGION || 'us-east-1' });
      await client.send(new StopInstancesCommand({ InstanceIds: [instanceId] }));
      console.log(`✅ AWS instance stopped: ${instanceId}`);
    }
    
    const vm = await dataStore.getVM(instanceId);
    if (vm) {
      vm.status = 'Stopped';
      await dataStore.updateVM(instanceId, vm);
    }
    
    res.json({ message: 'Instance stopped', instanceId });
  } catch (err) {
    console.error('❌ Stop error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Terminate instance - AWS + database
router.delete('/terminate/:instanceId', async (req, res) => {
  try {
    const { instanceId } = req.params;
    
    if (instanceId.startsWith('i-')) {
      const client = new EC2Client({ region: process.env.AWS_REGION || 'us-east-1' });
      await client.send(new TerminateInstancesCommand({ InstanceIds: [instanceId] }));
      console.log(`✅ AWS instance terminated: ${instanceId}`);
    }
    
    const deleted = await dataStore.deleteVM(instanceId);
    if (deleted) {
      console.log(`✅ VM removed from database: ${instanceId}`);
      res.json({ message: 'VM terminated successfully', instanceId });
    } else {
      res.status(404).json({ error: 'VM not found in database' });
    }
  } catch (err) {
    console.error('❌ Terminate error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Sync AWS status to database
router.post('/sync-status', async (req, res) => {
  try {
    const vms = await dataStore.getAllVMs();
    const client = new EC2Client({ region: process.env.AWS_REGION || 'us-east-1' });
    let syncedCount = 0;

    for (const vm of vms) {
      if (vm.id && vm.id.startsWith('i-')) {
        try {
          const result = await client.send(new DescribeInstancesCommand({ InstanceIds: [vm.id] }));
          const instance = result.Reservations[0]?.Instances[0];
          if (instance) {
            const awsStatus = instance.State.Name;
            const dbStatus = awsStatus === 'running' ? 'Running' : awsStatus === 'stopped' ? 'Stopped' : 'Terminated';
            
            if (vm.status !== dbStatus) {
              vm.status = dbStatus;
              await dataStore.updateVM(vm.id, vm);
              syncedCount++;
              console.log(`🔄 Synced ${vm.id}: ${dbStatus}`);
            }
          }
        } catch (err) {
          if (err.name === 'InvalidInstanceID.NotFound') {
            await dataStore.deleteVM(vm.id);
            syncedCount++;
            console.log(`🗑️ Removed deleted instance: ${vm.id}`);
          }
        }
      }
    }

    res.json({ message: `Synced ${syncedCount} instances`, syncedCount });
  } catch (err) {
    console.error('❌ Sync error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;