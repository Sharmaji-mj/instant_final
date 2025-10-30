// // // // // // // // // // const {
// // // // // // // // // //   EC2Client,
// // // // // // // // // //   RunInstancesCommand,
// // // // // // // // // //   DescribeInstancesCommand,
// // // // // // // // // //   CreateTagsCommand,
// // // // // // // // // // } = require('@aws-sdk/client-ec2');
 
// // // // // // // // // // async function launchInstance({
// // // // // // // // // //   name,
// // // // // // // // // //   os = 'Ubuntu 22.04',
// // // // // // // // // //   instanceType = 't3.large',
// // // // // // // // // //   region,
// // // // // // // // // //   storageGb = 50,
// // // // // // // // // //   publicIp = true,
// // // // // // // // // //   subnetId,
// // // // // // // // // //   securityGroupIds,
// // // // // // // // // //   keyName,
// // // // // // // // // //   userData,
// // // // // // // // // // }) {
// // // // // // // // // //   const amiMap = {
// // // // // // // // // //     'Ubuntu 22.04': process.env.AMI_UBUNTU_2204,
// // // // // // // // // //     'Windows Server 2022': process.env.AMI_WINDOWS_2022,
// // // // // // // // // //   };
// // // // // // // // // //   const imageId = amiMap[os] || process.env.AMI_DEFAULT;
// // // // // // // // // //   if (!imageId) throw new Error('AMI not configured for this region/OS');
 
// // // // // // // // // //   const client = new EC2Client({ region });
 
// // // // // // // // // //   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: publicIp };
// // // // // // // // // //   if (subnetId) ni.SubnetId = subnetId;
// // // // // // // // // //   if (securityGroupIds?.length) ni.Groups = securityGroupIds;
 
// // // // // // // // // //   const params = {
// // // // // // // // // //     ImageId: imageId,
// // // // // // // // // //     InstanceType: instanceType,
// // // // // // // // // //     MinCount: 1,
// // // // // // // // // //     MaxCount: 1,
// // // // // // // // // //     NetworkInterfaces: [ni],
// // // // // // // // // //     BlockDeviceMappings: [{
// // // // // // // // // //       DeviceName: '/dev/sda1',
// // // // // // // // // //       Ebs: { VolumeSize: storageGb, VolumeType: 'gp3', DeleteOnTermination: true },
// // // // // // // // // //     }],
// // // // // // // // // //     TagSpecifications: [{
// // // // // // // // // //       ResourceType: 'instance',
// // // // // // // // // //       Tags: [{ Key: 'Name', Value: name }],
// // // // // // // // // //     }],
// // // // // // // // // //   };
 
// // // // // // // // // //   if (keyName) params.KeyName = keyName;
// // // // // // // // // //   if (userData) {
// // // // // // // // // //     const toB64 = s => Buffer.from(s, 'utf-8').toString('base64');
// // // // // // // // // //     params.UserData = /^[A-Za-z0-9+/=]+$/.test(userData) ? userData : toB64(userData);
// // // // // // // // // //   }
 
// // // // // // // // // //   const run = await client.send(new RunInstancesCommand(params));
// // // // // // // // // //   const instanceId = run?.Instances?.[0]?.InstanceId;
// // // // // // // // // //   if (!instanceId) throw new Error('RunInstances did not return an instanceId');
 
// // // // // // // // // //   await client.send(new CreateTagsCommand({
// // // // // // // // // //     Resources: [instanceId],
// // // // // // // // // //     Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
// // // // // // // // // //   }));
 
// // // // // // // // // //   let publicIpV4 = null;
// // // // // // // // // //   try {
// // // // // // // // // //     for (let i = 0; i < 6; i++) {
// // // // // // // // // //       await new Promise(r => setTimeout(r, 2000));
// // // // // // // // // //       const d = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
// // // // // // // // // //       const ni0 = d?.Reservations?.[0]?.Instances?.[0]?.NetworkInterfaces?.[0];
// // // // // // // // // //       publicIpV4 = ni0?.Association?.PublicIp || null;
// // // // // // // // // //       if (publicIpV4) break;
// // // // // // // // // //     }
// // // // // // // // // //   } catch {}
 
// // // // // // // // // //   return { instanceId, region, name, publicIp: publicIpV4 };
// // // // // // // // // // }
 
// // // // // // // // // // module.exports = { launchInstance };
// // // // // // // // // // const {

// // // // // // // // // //   EC2Client,

// // // // // // // // // //   RunInstancesCommand,

// // // // // // // // // //   DescribeInstancesCommand,

// // // // // // // // // //   CreateTagsCommand,

// // // // // // // // // // } = require('@aws-sdk/client-ec2');
 
// // // // // // // // // // async function launchInstance({

// // // // // // // // // //   name,

// // // // // // // // // //   os = 'Ubuntu 22.04',

// // // // // // // // // //   instanceType = 't3.large',

// // // // // // // // // //   region,

// // // // // // // // // //   storageGb = 50,

// // // // // // // // // //   publicIp = true,

// // // // // // // // // //   subnetId,

// // // // // // // // // //   securityGroupIds,

// // // // // // // // // //   keyName,

// // // // // // // // // //   userData,

// // // // // // // // // // }) {

// // // // // // // // // //   // --- Region fallback ---

// // // // // // // // // //   region = (region || process.env.AWS_REGION || 'eu-central-1').replace(/[a-z]$/, '');
 
// // // // // // // // // //   // --- Environment-driven AMI map (per region support) ---

// // // // // // // // // //   const amiMap = {

// // // // // // // // // //     'eu-central-1': {

// // // // // // // // // //       'Ubuntu 22.04': process.env.AMI_EUCENTRAL_UBUNTU_2204,

// // // // // // // // // //       'Windows Server 2022': process.env.AMI_EUCENTRAL_WINDOWS_2022,

// // // // // // // // // //     },

// // // // // // // // // //     'us-east-1': {

// // // // // // // // // //       'Ubuntu 22.04': process.env.AMI_USEAST_UBUNTU_2204,

// // // // // // // // // //       'Windows Server 2022': process.env.AMI_USEAST_WINDOWS_2022,

// // // // // // // // // //     },

// // // // // // // // // //   };
 
// // // // // // // // // //   // --- Select image safely ---

// // // // // // // // // //   const imageId =

// // // // // // // // // //     (amiMap[region] && amiMap[region][os]) ||

// // // // // // // // // //     process.env.AMI_DEFAULT ||

// // // // // // // // // //     (amiMap['eu-central-1'] && amiMap['eu-central-1']['Ubuntu 22.04']);
 
// // // // // // // // // //   if (!imageId) throw new Error(`AMI not configured for this region/OS`);
 
// // // // // // // // // //   const client = new EC2Client({ region });
 
// // // // // // // // // //   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: publicIp };

// // // // // // // // // //   if (subnetId) ni.SubnetId = subnetId;

// // // // // // // // // //   if (securityGroupIds?.length) ni.Groups = securityGroupIds;
 
// // // // // // // // // //   const params = {

// // // // // // // // // //     ImageId: imageId,

// // // // // // // // // //     InstanceType: instanceType,

// // // // // // // // // //     MinCount: 1,

// // // // // // // // // //     MaxCount: 1,

// // // // // // // // // //     NetworkInterfaces: [ni],

// // // // // // // // // //     BlockDeviceMappings: [

// // // // // // // // // //       {

// // // // // // // // // //         DeviceName: '/dev/sda1',

// // // // // // // // // //         Ebs: { VolumeSize: storageGb, VolumeType: 'gp3', DeleteOnTermination: true },

// // // // // // // // // //       },

// // // // // // // // // //     ],

// // // // // // // // // //     TagSpecifications: [

// // // // // // // // // //       {

// // // // // // // // // //         ResourceType: 'instance',

// // // // // // // // // //         Tags: [{ Key: 'Name', Value: name }],

// // // // // // // // // //       },

// // // // // // // // // //     ],

// // // // // // // // // //   };
 
// // // // // // // // // //   if (keyName) params.KeyName = keyName;

// // // // // // // // // //   if (userData) {

// // // // // // // // // //     const toB64 = s => Buffer.from(s, 'utf-8').toString('base64');

// // // // // // // // // //     params.UserData = /^[A-Za-z0-9+/=]+$/.test(userData) ? userData : toB64(userData);

// // // // // // // // // //   }
 
// // // // // // // // // //   const run = await client.send(new RunInstancesCommand(params));

// // // // // // // // // //   const instanceId = run?.Instances?.[0]?.InstanceId;

// // // // // // // // // //   if (!instanceId) throw new Error('RunInstances did not return an instanceId');
 
// // // // // // // // // //   await client.send(

// // // // // // // // // //     new CreateTagsCommand({

// // // // // // // // // //       Resources: [instanceId],

// // // // // // // // // //       Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],

// // // // // // // // // //     })

// // // // // // // // // //   );
 
// // // // // // // // // //   let publicIpV4 = null;

// // // // // // // // // //   try {

// // // // // // // // // //     for (let i = 0; i < 6; i++) {

// // // // // // // // // //       await new Promise(r => setTimeout(r, 2000));

// // // // // // // // // //       const d = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));

// // // // // // // // // //       const ni0 = d?.Reservations?.[0]?.Instances?.[0]?.NetworkInterfaces?.[0];

// // // // // // // // // //       publicIpV4 = ni0?.Association?.PublicIp || null;

// // // // // // // // // //       if (publicIpV4) break;

// // // // // // // // // //     }

// // // // // // // // // //   } catch (e) {

// // // // // // // // // //     console.warn('IP fetch failed:', e.message);

// // // // // // // // // //   }
 
// // // // // // // // // //   return { instanceId, region, name, publicIp: publicIpV4 };

// // // // // // // // // // }
 
// // // // // // // // // // module.exports = { launchInstance };



// // // // // // // // // // const {
// // // // // // // // // //   EC2Client,
// // // // // // // // // //   RunInstancesCommand,
// // // // // // // // // //   DescribeInstancesCommand,
// // // // // // // // // //   CreateTagsCommand,
// // // // // // // // // //   DescribeImagesCommand,
// // // // // // // // // // } = require('@aws-sdk/client-ec2');
 
// // // // // // // // // // /**
// // // // // // // // // // * Auto-discovers an AMI if one isn’t explicitly configured.
// // // // // // // // // // * Supports Ubuntu, Amazon Linux, Windows.
// // // // // // // // // // */
// // // // // // // // // // async function findLatestAmi(region, os) {
// // // // // // // // // //   const client = new EC2Client({ region });
 
// // // // // // // // // //   let filters = [];
// // // // // // // // // //   let owner = 'amazon'; // default AWS owner
 
// // // // // // // // // //   if (/ubuntu/i.test(os)) {
// // // // // // // // // //     owner = '099720109477'; // Canonical
// // // // // // // // // //     filters = [
// // // // // // // // // //       { Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] },
// // // // // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // // // // //       { Name: 'root-device-type', Values: ['ebs'] },
// // // // // // // // // //       { Name: 'virtualization-type', Values: ['hvm'] },
// // // // // // // // // //     ];
// // // // // // // // // //   } else if (/amazon linux/i.test(os)) {
// // // // // // // // // //     owner = '137112412989'; // Amazon Linux owner
// // // // // // // // // //     filters = [
// // // // // // // // // //       { Name: 'name', Values: ['amzn2-ami-hvm-*-x86_64-gp2'] },
// // // // // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // // // // //     ];
// // // // // // // // // //   } else if (/windows/i.test(os)) {
// // // // // // // // // //     filters = [
// // // // // // // // // //       { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
// // // // // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // // // // //     ];
// // // // // // // // // //   } else {
// // // // // // // // // //     throw new Error(`Unsupported OS for automatic AMI discovery: ${os}`);
// // // // // // // // // //   }
 
// // // // // // // // // //   const images = await client.send(new DescribeImagesCommand({ Owners: [owner], Filters: filters }));
 
// // // // // // // // // //   if (!images.Images?.length) {
// // // // // // // // // //     throw new Error(`No AMIs found in region ${region} for ${os}`);
// // // // // // // // // //   }
 
// // // // // // // // // //   // Sort by CreationDate descending
// // // // // // // // // //   const latest = images.Images.sort((a, b) =>
// // // // // // // // // //     new Date(b.CreationDate) - new Date(a.CreationDate)
// // // // // // // // // //   )[0];
 
// // // // // // // // // //   return latest.ImageId;
// // // // // // // // // // }
 
// // // // // // // // // // /**
// // // // // // // // // // * Launches an EC2 instance based on AI-suggested parameters.
// // // // // // // // // // */
// // // // // // // // // // async function launchInstance({
// // // // // // // // // //   name,
// // // // // // // // // //   os,
// // // // // // // // // //   instanceType,
// // // // // // // // // //   region,
// // // // // // // // // //   storageGb,
// // // // // // // // // //   publicIp,
// // // // // // // // // //   subnetId,
// // // // // // // // // //   securityGroupIds,
// // // // // // // // // //   keyName,
// // // // // // // // // //   userData,
// // // // // // // // // // }) {
// // // // // // // // // //   if (!os || !region) throw new Error('OS and region are required.');
// // // // // // // // // //   if (!instanceType) throw new Error('Instance type is required.');
 
// // // // // // // // // //   region = region.replace(/[a-z]$/, ''); // Normalize AZ (e.g. "eu-central-1a" → "eu-central-1")
// // // // // // // // // //   const client = new EC2Client({ region });
 
// // // // // // // // // //   // --- Auto-discover AMI ---
// // // // // // // // // //   let imageId;
// // // // // // // // // //   try {
// // // // // // // // // //     imageId = await findLatestAmi(region, os);
// // // // // // // // // //     console.log(`✅ Auto-discovered AMI for ${os} in ${region}: ${imageId}`);
// // // // // // // // // //   } catch (e) {
// // // // // // // // // //     console.error(`❌ Failed to auto-discover AMI: ${e.message}`);
// // // // // // // // // //     throw new Error(`AMI discovery failed for ${region}/${os}`);
// // // // // // // // // //   }
 
// // // // // // // // // //   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: !!publicIp };
// // // // // // // // // //   if (subnetId) ni.SubnetId = subnetId;
// // // // // // // // // //   if (securityGroupIds?.length) ni.Groups = securityGroupIds;
 
// // // // // // // // // //   const params = {
// // // // // // // // // //     ImageId: imageId,
// // // // // // // // // //     InstanceType: instanceType,
// // // // // // // // // //     MinCount: 1,
// // // // // // // // // //     MaxCount: 1,
// // // // // // // // // //     NetworkInterfaces: [ni],
// // // // // // // // // //     BlockDeviceMappings: [
// // // // // // // // // //       {
// // // // // // // // // //         DeviceName: '/dev/sda1',
// // // // // // // // // //         Ebs: {
// // // // // // // // // //           VolumeSize: Number(storageGb) || 30,
// // // // // // // // // //           VolumeType: 'gp3',
// // // // // // // // // //           DeleteOnTermination: true,
// // // // // // // // // //         },
// // // // // // // // // //       },
// // // // // // // // // //     ],
// // // // // // // // // //     TagSpecifications: [
// // // // // // // // // //       {
// // // // // // // // // //         ResourceType: 'instance',
// // // // // // // // // //         Tags: [{ Key: 'Name', Value: name || `vm-${Date.now()}` }],
// // // // // // // // // //       },
// // // // // // // // // //     ],
// // // // // // // // // //   };
 
// // // // // // // // // //   if (keyName) params.KeyName = keyName;
// // // // // // // // // //   if (userData) {
// // // // // // // // // //     const toB64 = s => Buffer.from(s, 'utf-8').toString('base64');
// // // // // // // // // //     params.UserData = /^[A-Za-z0-9+/=]+$/.test(userData)
// // // // // // // // // //       ? userData
// // // // // // // // // //       : toB64(userData);
// // // // // // // // // //   }
 
// // // // // // // // // //   const run = await client.send(new RunInstancesCommand(params));
// // // // // // // // // //   const instanceId = run?.Instances?.[0]?.InstanceId;
// // // // // // // // // //   if (!instanceId) throw new Error('RunInstances did not return an instanceId');
 
// // // // // // // // // //   // Tag instance for tracking
// // // // // // // // // //   await client.send(
// // // // // // // // // //     new CreateTagsCommand({
// // // // // // // // // //       Resources: [instanceId],
// // // // // // // // // //       Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
// // // // // // // // // //     })
// // // // // // // // // //   );
 
// // // // // // // // // //   // Try to retrieve the public IP
// // // // // // // // // //   let publicIpV4 = null;
// // // // // // // // // //   try {
// // // // // // // // // //     for (let i = 0; i < 6; i++) {
// // // // // // // // // //       await new Promise(r => setTimeout(r, 3000));
// // // // // // // // // //       const d = await client.send(
// // // // // // // // // //         new DescribeInstancesCommand({ InstanceIds: [instanceId] })
// // // // // // // // // //       );
// // // // // // // // // //       const ni0 = d?.Reservations?.[0]?.Instances?.[0]?.NetworkInterfaces?.[0];
// // // // // // // // // //       publicIpV4 = ni0?.Association?.PublicIp || null;
// // // // // // // // // //       if (publicIpV4) break;
// // // // // // // // // //     }
// // // // // // // // // //   } catch (e) {
// // // // // // // // // //     console.warn('Failed to retrieve public IP:', e.message);
// // // // // // // // // //   }
 
// // // // // // // // // //   return { instanceId, region, name, os, instanceType, publicIp: publicIpV4 };
// // // // // // // // // // }
 
// // // // // // // // // // module.exports = { launchInstance };


// // // // // // // // // // const {
// // // // // // // // // //   EC2Client,
// // // // // // // // // //   RunInstancesCommand,
// // // // // // // // // //   DescribeInstancesCommand,
// // // // // // // // // //   CreateTagsCommand,
// // // // // // // // // //   DescribeImagesCommand,
// // // // // // // // // // } = require('@aws-sdk/client-ec2');

// // // // // // // // // // /**
// // // // // // // // // //  * Auto-discovers an AMI if one isn’t explicitly configured.
// // // // // // // // // //  * Supports Ubuntu, Amazon Linux, Windows.
// // // // // // // // // //  */
// // // // // // // // // // async function findLatestAmi(region, os) {
// // // // // // // // // //   const client = new EC2Client({ region });

// // // // // // // // // //   let filters = [];
// // // // // // // // // //   let owner = 'amazon'; // default AWS owner

// // // // // // // // // //   if (/ubuntu/i.test(os)) {
// // // // // // // // // //     owner = '099720109477'; // Canonical
// // // // // // // // // //     filters = [
// // // // // // // // // //       { Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] },
// // // // // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // // // // //       { Name: 'root-device-type', Values: ['ebs'] },
// // // // // // // // // //       { Name: 'virtualization-type', Values: ['hvm'] },
// // // // // // // // // //     ];
// // // // // // // // // //   } else if (/amazon linux/i.test(os)) {
// // // // // // // // // //     owner = '137112412989'; // Amazon Linux owner
// // // // // // // // // //     filters = [
// // // // // // // // // //       { Name: 'name', Values: ['amzn2-ami-hvm-*-x86_64-gp2'] },
// // // // // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // // // // //     ];
// // // // // // // // // //   } else if (/windows/i.test(os)) {
// // // // // // // // // //     filters = [
// // // // // // // // // //       { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
// // // // // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // // // // //     ];
// // // // // // // // // //   } else {
// // // // // // // // // //     throw new Error(`Unsupported OS for automatic AMI discovery: ${os}`);
// // // // // // // // // //   }

// // // // // // // // // //   const images = await client.send(new DescribeImagesCommand({ Owners: [owner], Filters: filters }));

// // // // // // // // // //   if (!images.Images?.length) {
// // // // // // // // // //     throw new Error(`No AMIs found in region ${region} for ${os}`);
// // // // // // // // // //   }

// // // // // // // // // //   // Sort by CreationDate descending
// // // // // // // // // //   const latest = images.Images.sort((a, b) =>
// // // // // // // // // //     new Date(b.CreationDate) - new Date(a.CreationDate)
// // // // // // // // // //   )[0];

// // // // // // // // // //   return latest.ImageId;
// // // // // // // // // // }

// // // // // // // // // // /**
// // // // // // // // // //  * Launches an EC2 instance based on AI-suggested parameters.
// // // // // // // // // //  */
// // // // // // // // // // async function launchInstance({
// // // // // // // // // //   name,
// // // // // // // // // //   os,
// // // // // // // // // //   instanceType,
// // // // // // // // // //   region,
// // // // // // // // // //   storageGb,
// // // // // // // // // //   publicIp,
// // // // // // // // // //   subnetId,
// // // // // // // // // //   securityGroupIds,
// // // // // // // // // //   keyName,
// // // // // // // // // //   userData,
// // // // // // // // // // }) {
// // // // // // // // // //   if (!os || !region) throw new Error('OS and region are required.');
// // // // // // // // // //   if (!instanceType) throw new Error('Instance type is required.');

// // // // // // // // // //   // Normalize region (remove AZ suffix)
// // // // // // // // // //   region = region.replace(/[a-z]$/, '');
// // // // // // // // // //   const client = new EC2Client({ region });

// // // // // // // // // //   // --- Auto-discover AMI ---
// // // // // // // // // //   let imageId;
// // // // // // // // // //   try {
// // // // // // // // // //     imageId = await findLatestAmi(region, os);
// // // // // // // // // //     console.log(`✅ Auto-discovered AMI for ${os} in ${region}: ${imageId}`);
// // // // // // // // // //   } catch (e) {
// // // // // // // // // //     console.error(`❌ Failed to auto-discover AMI: ${e.message}`);
// // // // // // // // // //     throw new Error(`AMI discovery failed for ${region}/${os}`);
// // // // // // // // // //   }

// // // // // // // // // //   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: !!publicIp };
// // // // // // // // // //   if (subnetId) ni.SubnetId = subnetId;
// // // // // // // // // //   if (securityGroupIds?.length) ni.Groups = securityGroupIds;

// // // // // // // // // //   const params = {
// // // // // // // // // //     ImageId: imageId,
// // // // // // // // // //     InstanceType: instanceType,
// // // // // // // // // //     MinCount: 1,
// // // // // // // // // //     MaxCount: 1,
// // // // // // // // // //     NetworkInterfaces: [ni],
// // // // // // // // // //     BlockDeviceMappings: [
// // // // // // // // // //       {
// // // // // // // // // //         DeviceName: '/dev/sda1',
// // // // // // // // // //         Ebs: {
// // // // // // // // // //           VolumeSize: Number(storageGb) || 30,
// // // // // // // // // //           VolumeType: 'gp3',
// // // // // // // // // //           DeleteOnTermination: true,
// // // // // // // // // //         },
// // // // // // // // // //       },
// // // // // // // // // //     ],
// // // // // // // // // //     TagSpecifications: [
// // // // // // // // // //       {
// // // // // // // // // //         ResourceType: 'instance',
// // // // // // // // // //         Tags: [{ Key: 'Name', Value: name || `vm-${Date.now()}` }],
// // // // // // // // // //       },
// // // // // // // // // //     ],
// // // // // // // // // //   };

// // // // // // // // // //   if (keyName) params.KeyName = keyName;
// // // // // // // // // //   if (userData) {
// // // // // // // // // //     const toB64 = s => Buffer.from(s, 'utf-8').toString('base64');
// // // // // // // // // //     params.UserData = /^[A-Za-z0-9+/=]+$/.test(userData)
// // // // // // // // // //       ? userData
// // // // // // // // // //       : toB64(userData);
// // // // // // // // // //   }

// // // // // // // // // //   // Step 1: Launch instance
// // // // // // // // // //   const run = await client.send(new RunInstancesCommand(params));
// // // // // // // // // //   const instanceId = run?.Instances?.[0]?.InstanceId;
// // // // // // // // // //   if (!instanceId) throw new Error('RunInstances did not return an instanceId');

// // // // // // // // // //   console.log(`🚀 Instance launched: ${instanceId}`);

// // // // // // // // // //   // Step 2: Tag for tracking
// // // // // // // // // //   await client.send(
// // // // // // // // // //     new CreateTagsCommand({
// // // // // // // // // //       Resources: [instanceId],
// // // // // // // // // //       Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
// // // // // // // // // //     })
// // // // // // // // // //   );

// // // // // // // // // //   // Step 3: Retrieve IP and state with retry logic
// // // // // // // // // //   let publicIpV4 = null;
// // // // // // // // // //   let instanceState = 'pending';
// // // // // // // // // //   let privateIp = null;

// // // // // // // // // //   for (let i = 0; i < 10; i++) {
// // // // // // // // // //     await new Promise(r => setTimeout(r, 5000)); // wait 5s
// // // // // // // // // //     const desc = await client.send(
// // // // // // // // // //       new DescribeInstancesCommand({ InstanceIds: [instanceId] })
// // // // // // // // // //     );

// // // // // // // // // //     const inst = desc?.Reservations?.[0]?.Instances?.[0];
// // // // // // // // // //     if (!inst) continue;

// // // // // // // // // //     instanceState = inst.State?.Name;
// // // // // // // // // //     privateIp = inst.PrivateIpAddress;
// // // // // // // // // //     publicIpV4 = inst?.NetworkInterfaces?.[0]?.Association?.PublicIp || null;

// // // // // // // // // //     if (publicIpV4 && instanceState === 'running') break;
// // // // // // // // // //   }

// // // // // // // // // //   // Step 4: Generate temporary credentials
// // // // // // // // // //   const tempUsername = `user_${Date.now().toString().slice(-5)}`;
// // // // // // // // // //   const tempPassword = Math.random().toString(36).slice(-8).toUpperCase();

// // // // // // // // // //   return {
// // // // // // // // // //     instanceId,
// // // // // // // // // //     region,
// // // // // // // // // //     name,
// // // // // // // // // //     os,
// // // // // // // // // //     instanceType,
// // // // // // // // // //     publicIp: publicIpV4 || 'Pending',
// // // // // // // // // //     privateIp,
// // // // // // // // // //     state: instanceState,
// // // // // // // // // //     credentials: {
// // // // // // // // // //       username: tempUsername,
// // // // // // // // // //       password: tempPassword,
// // // // // // // // // //     },
// // // // // // // // // //   };
// // // // // // // // // // }

// // // // // // // // // // module.exports = { launchInstance };


// // // // // // // // // const {
// // // // // // // // //   EC2Client,
// // // // // // // // //   RunInstancesCommand,
// // // // // // // // //   DescribeInstancesCommand,
// // // // // // // // //   CreateTagsCommand,
// // // // // // // // //   DescribeImagesCommand,
// // // // // // // // //   AuthorizeSecurityGroupIngressCommand,
// // // // // // // // // } = require('@aws-sdk/client-ec2');

// // // // // // // // // /**
// // // // // // // // //  * Finds the latest AMI automatically based on OS.
// // // // // // // // //  */
// // // // // // // // // async function findLatestAmi(region, os) {
// // // // // // // // //   const client = new EC2Client({ region });
// // // // // // // // //   let filters = [];
// // // // // // // // //   let owner = 'amazon';

// // // // // // // // //   if (/ubuntu/i.test(os)) {
// // // // // // // // //     owner = '099720109477';
// // // // // // // // //     filters = [
// // // // // // // // //       { Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] },
// // // // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // // // //     ];
// // // // // // // // //   } else if (/amazon linux/i.test(os)) {
// // // // // // // // //     owner = '137112412989';
// // // // // // // // //     filters = [
// // // // // // // // //       { Name: 'name', Values: ['amzn2-ami-hvm-*-x86_64-gp2'] },
// // // // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // // // //     ];
// // // // // // // // //   } else if (/windows/i.test(os)) {
// // // // // // // // //     owner = 'amazon';
// // // // // // // // //     filters = [
// // // // // // // // //       { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
// // // // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // // // //     ];
// // // // // // // // //   } else {
// // // // // // // // //     throw new Error(`Unsupported OS: ${os}`);
// // // // // // // // //   }

// // // // // // // // //   const { Images } = await client.send(new DescribeImagesCommand({ Owners: [owner], Filters: filters }));
// // // // // // // // //   if (!Images?.length) throw new Error(`No AMI found for ${os} in ${region}`);

// // // // // // // // //   const latest = Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate))[0];
// // // // // // // // //   return latest.ImageId;
// // // // // // // // // }

// // // // // // // // // /**
// // // // // // // // //  * Launches EC2 instance and creates an RDP user if Windows.
// // // // // // // // //  */
// // // // // // // // // async function launchInstance({
// // // // // // // // //   name,
// // // // // // // // //   os,
// // // // // // // // //   instanceType,
// // // // // // // // //   region,
// // // // // // // // //   storageGb,
// // // // // // // // //   publicIp,
// // // // // // // // //   subnetId,
// // // // // // // // //   securityGroupIds,
// // // // // // // // //   keyName,
// // // // // // // // // }) {
// // // // // // // // //   if (!os || !region) throw new Error('OS and region required.');
// // // // // // // // //   region = region.replace(/[a-z]$/, '');

// // // // // // // // //   const client = new EC2Client({ region });

// // // // // // // // //   // Auto-discover AMI
// // // // // // // // //   const imageId = await findLatestAmi(region, os);
// // // // // // // // //   console.log(`✅ AMI for ${os}: ${imageId}`);

// // // // // // // // //   // Create temp credentials
// // // // // // // // //   const username = 'rdpuser';
// // // // // // // // //   const password = `Temp@${Math.random().toString(36).slice(-6).toUpperCase()}`;

// // // // // // // // //   // Auto-create Windows user on boot
// // // // // // // // //   let userData = '';
// // // // // // // // //   if (/windows/i.test(os)) {
// // // // // // // // //     userData = `
// // // // // // // // // <powershell>
// // // // // // // // // net user ${username} "${password}" /add
// // // // // // // // // net localgroup "Remote Desktop Users" ${username} /add
// // // // // // // // // Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server" -Name "fDenyTSConnections" -Value 0
// // // // // // // // // Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
// // // // // // // // // </powershell>
// // // // // // // // // `;
// // // // // // // // //   }

// // // // // // // // //   // Define network
// // // // // // // // //   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: !!publicIp };
// // // // // // // // //   if (subnetId) ni.SubnetId = subnetId;
// // // // // // // // //   if (securityGroupIds?.length) ni.Groups = securityGroupIds;

// // // // // // // // //   const params = {
// // // // // // // // //     ImageId: imageId,
// // // // // // // // //     InstanceType: instanceType,
// // // // // // // // //     MinCount: 1,
// // // // // // // // //     MaxCount: 1,
// // // // // // // // //     NetworkInterfaces: [ni],
// // // // // // // // //     BlockDeviceMappings: [
// // // // // // // // //       {
// // // // // // // // //         DeviceName: '/dev/sda1',
// // // // // // // // //         Ebs: { VolumeSize: Number(storageGb) || 50, VolumeType: 'gp3', DeleteOnTermination: true },
// // // // // // // // //       },
// // // // // // // // //     ],
// // // // // // // // //     TagSpecifications: [
// // // // // // // // //       {
// // // // // // // // //         ResourceType: 'instance',
// // // // // // // // //         Tags: [{ Key: 'Name', Value: name || `vm-${Date.now()}` }],
// // // // // // // // //       },
// // // // // // // // //     ],
// // // // // // // // //   };

// // // // // // // // //   if (keyName) params.KeyName = keyName;
// // // // // // // // //   if (userData) {
// // // // // // // // //     params.UserData = Buffer.from(userData, 'utf-8').toString('base64');
// // // // // // // // //   } else if (/windows/i.test(os)) {
// // // // // // // // //     params.UserData = Buffer.from(userData, 'utf-8').toString('base64');
// // // // // // // // //   }

// // // // // // // // //   // Launch instance
// // // // // // // // //   const run = await client.send(new RunInstancesCommand(params));
// // // // // // // // //   const instanceId = run?.Instances?.[0]?.InstanceId;
// // // // // // // // //   console.log(`🚀 Instance launched: ${instanceId}`);

// // // // // // // // //   // Tag instance
// // // // // // // // //   await client.send(new CreateTagsCommand({
// // // // // // // // //     Resources: [instanceId],
// // // // // // // // //     Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
// // // // // // // // //   }));

// // // // // // // // //   // Wait for public IP
// // // // // // // // //   let publicIpV4 = null;
// // // // // // // // //   let privateIp = null;
// // // // // // // // //   for (let i = 0; i < 10; i++) {
// // // // // // // // //     await new Promise(r => setTimeout(r, 6000));
// // // // // // // // //     const desc = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
// // // // // // // // //     const inst = desc?.Reservations?.[0]?.Instances?.[0];
// // // // // // // // //     if (!inst) continue;
// // // // // // // // //     publicIpV4 = inst?.NetworkInterfaces?.[0]?.Association?.PublicIp || null;
// // // // // // // // //     privateIp = inst.PrivateIpAddress;
// // // // // // // // //     if (publicIpV4) break;
// // // // // // // // //   }

// // // // // // // // //   // Ensure RDP port open
// // // // // // // // //   if (/windows/i.test(os) && securityGroupIds?.length) {
// // // // // // // // //     try {
// // // // // // // // //       await client.send(
// // // // // // // // //         new AuthorizeSecurityGroupIngressCommand({
// // // // // // // // //           GroupId: securityGroupIds[0],
// // // // // // // // //           IpPermissions: [
// // // // // // // // //             {
// // // // // // // // //               IpProtocol: 'tcp',
// // // // // // // // //               FromPort: 3389,
// // // // // // // // //               ToPort: 3389,
// // // // // // // // //               IpRanges: [{ CidrIp: '0.0.0.0/0' }],
// // // // // // // // //             },
// // // // // // // // //           ],
// // // // // // // // //         })
// // // // // // // // //       );
// // // // // // // // //       console.log('✅ RDP port (3389) opened.');
// // // // // // // // //     } catch (err) {
// // // // // // // // //       console.log('⚠️ RDP rule may already exist:', err.message);
// // // // // // // // //     }
// // // // // // // // //   }

// // // // // // // // //   return {
// // // // // // // // //     instanceId,
// // // // // // // // //     name,
// // // // // // // // //     os,
// // // // // // // // //     region,
// // // // // // // // //     instanceType,
// // // // // // // // //     publicIp: publicIpV4 || 'Pending',
// // // // // // // // //     privateIp,
// // // // // // // // //     credentials: /windows/i.test(os)
// // // // // // // // //       ? { username, password }
// // // // // // // // //       : { username: 'ubuntu', password: 'Use SSH key' },
// // // // // // // // //   };
// // // // // // // // // }

// // // // // // // // // module.exports = { launchInstance };
// // // // // // // // const {
// // // // // // // //   EC2Client,
// // // // // // // //   RunInstancesCommand,
// // // // // // // //   DescribeInstancesCommand,
// // // // // // // //   CreateTagsCommand,
// // // // // // // //   DescribeImagesCommand,
// // // // // // // //   AuthorizeSecurityGroupIngressCommand,
// // // // // // // // } = require("@aws-sdk/client-ec2");

// // // // // // // // /**
// // // // // // // //  * Finds the latest AMI automatically based on OS.
// // // // // // // //  */
// // // // // // // // async function findLatestAmi(region, os) {
// // // // // // // //   const client = new EC2Client({ region });
// // // // // // // //   let filters = [];
// // // // // // // //   let owner = "amazon";

// // // // // // // //   if (/ubuntu/i.test(os)) {
// // // // // // // //     owner = "099720109477";
// // // // // // // //     filters = [
// // // // // // // //       { Name: "name", Values: ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"] },
// // // // // // // //       { Name: "state", Values: ["available"] },
// // // // // // // //     ];
// // // // // // // //   } else if (/amazon linux/i.test(os)) {
// // // // // // // //     owner = "137112412989";
// // // // // // // //     filters = [
// // // // // // // //       { Name: "name", Values: ["amzn2-ami-hvm-*-x86_64-gp2"] },
// // // // // // // //       { Name: "state", Values: ["available"] },
// // // // // // // //     ];
// // // // // // // //   } else if (/windows/i.test(os)) {
// // // // // // // //     filters = [
// // // // // // // //       { Name: "name", Values: ["Windows_Server-2022-English-Full-Base-*"] },
// // // // // // // //       { Name: "state", Values: ["available"] },
// // // // // // // //     ];
// // // // // // // //   } else {
// // // // // // // //     throw new Error(`Unsupported OS: ${os}`);
// // // // // // // //   }

// // // // // // // //   const { Images } = await client.send(new DescribeImagesCommand({ Owners: [owner], Filters: filters }));
// // // // // // // //   if (!Images?.length) throw new Error(`No AMI found for ${os} in ${region}`);
// // // // // // // //   const latest = Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate))[0];
// // // // // // // //   return latest.ImageId;
// // // // // // // // }

// // // // // // // // /**
// // // // // // // //  * Launches EC2 instance and ensures RDP access + credentials for Windows.
// // // // // // // //  */
// // // // // // // // async function launchInstance({
// // // // // // // //   name,
// // // // // // // //   os,
// // // // // // // //   instanceType,
// // // // // // // //   region,
// // // // // // // //   storageGb,
// // // // // // // //   publicIp,
// // // // // // // //   subnetId,
// // // // // // // //   securityGroupIds,
// // // // // // // //   keyName,
// // // // // // // // }) {
// // // // // // // //   if (!os || !region) throw new Error("OS and region required.");
// // // // // // // //   region = region.replace(/[a-z]$/, "");

// // // // // // // //   const client = new EC2Client({ region });
// // // // // // // //   const imageId = await findLatestAmi(region, os);
// // // // // // // //   console.log(`✅ Using AMI: ${imageId}`);

// // // // // // // //   const username = /windows/i.test(os) ? "rdpuser" : "ubuntu";
// // // // // // // //   const password = /windows/i.test(os)
// // // // // // // //     ? `Temp@${Math.random().toString(36).slice(-6).toUpperCase()}`
// // // // // // // //     : "Use SSH key";

// // // // // // // //   let userData = "";
// // // // // // // //   if (/windows/i.test(os)) {
// // // // // // // //     userData = `
// // // // // // // // <powershell>
// // // // // // // // net user ${username} "${password}" /add
// // // // // // // // net localgroup "Remote Desktop Users" ${username} /add
// // // // // // // // Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server" -Name "fDenyTSConnections" -Value 0
// // // // // // // // Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
// // // // // // // // </powershell>`;
// // // // // // // //   }

// // // // // // // //   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: !!publicIp };
// // // // // // // //   if (subnetId) ni.SubnetId = subnetId;
// // // // // // // //   if (securityGroupIds?.length) ni.Groups = securityGroupIds;

// // // // // // // //   const params = {
// // // // // // // //     ImageId: imageId,
// // // // // // // //     InstanceType: instanceType,
// // // // // // // //     MinCount: 1,
// // // // // // // //     MaxCount: 1,
// // // // // // // //     NetworkInterfaces: [ni],
// // // // // // // //     BlockDeviceMappings: [
// // // // // // // //       {
// // // // // // // //         DeviceName: "/dev/sda1",
// // // // // // // //         Ebs: { VolumeSize: Number(storageGb) || 50, VolumeType: "gp3", DeleteOnTermination: true },
// // // // // // // //       },
// // // // // // // //     ],
// // // // // // // //     TagSpecifications: [
// // // // // // // //       {
// // // // // // // //         ResourceType: "instance",
// // // // // // // //         Tags: [{ Key: "Name", Value: name || `vm-${Date.now()}` }],
// // // // // // // //       },
// // // // // // // //     ],
// // // // // // // //   };

// // // // // // // //   if (keyName) params.KeyName = keyName;
// // // // // // // //   if (userData) params.UserData = Buffer.from(userData, "utf-8").toString("base64");

// // // // // // // //   // Launch
// // // // // // // //   const run = await client.send(new RunInstancesCommand(params));
// // // // // // // //   const instanceId = run?.Instances?.[0]?.InstanceId;
// // // // // // // //   console.log(`🚀 Instance launched: ${instanceId}`);

// // // // // // // //   await client.send(
// // // // // // // //     new CreateTagsCommand({
// // // // // // // //       Resources: [instanceId],
// // // // // // // //       Tags: [{ Key: "launched-by", Value: "instant-vm" }],
// // // // // // // //     })
// // // // // // // //   );

// // // // // // // //   // Wait until instance is running + IP assigned
// // // // // // // //   let publicIpV4 = null;
// // // // // // // //   let privateIp = null;
// // // // // // // //   let instanceState = "pending";
// // // // // // // //   let instanceName = name;

// // // // // // // //   for (let i = 0; i < 20; i++) {
// // // // // // // //     await new Promise((r) => setTimeout(r, 8000)); // wait 8s
// // // // // // // //     const desc = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
// // // // // // // //     const inst = desc?.Reservations?.[0]?.Instances?.[0];
// // // // // // // //     if (!inst) continue;

// // // // // // // //     instanceState = inst.State?.Name || instanceState;
// // // // // // // //     privateIp = inst.PrivateIpAddress || privateIp;
// // // // // // // //     publicIpV4 = inst?.NetworkInterfaces?.[0]?.Association?.PublicIp || null;

// // // // // // // //     const tagName = inst.Tags?.find((t) => t.Key === "Name");
// // // // // // // //     if (tagName) instanceName = tagName.Value;

// // // // // // // //     if (instanceState === "running" && publicIpV4) break;
// // // // // // // //   }

// // // // // // // //   // Open RDP port if Windows
// // // // // // // //   if (/windows/i.test(os) && securityGroupIds?.length) {
// // // // // // // //     try {
// // // // // // // //       await client.send(
// // // // // // // //         new AuthorizeSecurityGroupIngressCommand({
// // // // // // // //           GroupId: securityGroupIds[0],
// // // // // // // //           IpPermissions: [
// // // // // // // //             {
// // // // // // // //               IpProtocol: "tcp",
// // // // // // // //               FromPort: 3389,
// // // // // // // //               ToPort: 3389,
// // // // // // // //               IpRanges: [{ CidrIp: "0.0.0.0/0" }],
// // // // // // // //             },
// // // // // // // //           ],
// // // // // // // //         })
// // // // // // // //       );
// // // // // // // //       console.log("✅ RDP port (3389) opened.");
// // // // // // // //     } catch (err) {
// // // // // // // //       console.log("⚠️ RDP rule may already exist:", err.message);
// // // // // // // //     }
// // // // // // // //   }

// // // // // // // //   return {
// // // // // // // //     instanceId,
// // // // // // // //     instanceName,
// // // // // // // //     region,
// // // // // // // //     os,
// // // // // // // //     instanceType,
// // // // // // // //     publicIp: publicIpV4 || "Pending",
// // // // // // // //     privateIp: privateIp || "Pending",
// // // // // // // //     state: instanceState,
// // // // // // // //     credentials: { username, password },
// // // // // // // //   };
// // // // // // // // }

// // // // // // // // module.exports = { launchInstance };
// // // // // // // // /aws/ec2.js
// // // // // // // const {
// // // // // // //   EC2Client,
// // // // // // //   RunInstancesCommand,
// // // // // // //   DescribeImagesCommand,
// // // // // // //   CreateTagsCommand,
// // // // // // //   AuthorizeSecurityGroupIngressCommand
// // // // // // // } = require('@aws-sdk/client-ec2');

// // // // // // // require('dotenv').config();

// // // // // // // /**
// // // // // // //  * Automatically find the latest official AMI for the given OS and region.
// // // // // // //  */
// // // // // // // async function findLatestAmi(region, os) {
// // // // // // //   const client = new EC2Client({ region });

// // // // // // //   let filters;
// // // // // // //   if (os.toLowerCase().includes('ubuntu')) {
// // // // // // //     filters = [
// // // // // // //       { Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] },
// // // // // // //       { Name: 'state', Values: ['available'] },
// // // // // // //       { Name: 'virtualization-type', Values: ['hvm'] }
// // // // // // //     ];
// // // // // // //     const result = await client.send(new DescribeImagesCommand({
// // // // // // //       Filters: filters,
// // // // // // //       Owners: ['099720109477'], // Canonical (Ubuntu)
// // // // // // //     }));
// // // // // // //     const sorted = result.Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate));
// // // // // // //     return sorted[0].ImageId;
// // // // // // //   }

// // // // // // //   if (os.toLowerCase().includes('windows')) {
// // // // // // //     filters = [
// // // // // // //       { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
// // // // // // //       { Name: 'state', Values: ['available'] }
// // // // // // //     ];
// // // // // // //     const result = await client.send(new DescribeImagesCommand({
// // // // // // //       Filters: filters,
// // // // // // //       Owners: ['801119661308'], // Microsoft
// // // // // // //     }));
// // // // // // //     const sorted = result.Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate));
// // // // // // //     return sorted[0].ImageId;
// // // // // // //   }

// // // // // // //   throw new Error(`Unsupported OS: ${os}`);
// // // // // // // }

// // // // // // // /**
// // // // // // //  * Launch EC2 instance with automatic RDP + temporary user setup.
// // // // // // //  */
// // // // // // // async function launchInstance({
// // // // // // //   name,
// // // // // // //   os,
// // // // // // //   instanceType = 't3.large',
// // // // // // //   region = 'eu-central-1',
// // // // // // //   storageGb = 50,
// // // // // // //   publicIp = true,
// // // // // // //   keyName,
// // // // // // //   securityGroupIds = [],
// // // // // // // }) {
// // // // // // //   const client = new EC2Client({ region });

// // // // // // //   // 1️⃣ Find AMI dynamically
// // // // // // //   const ami = await findLatestAmi(region, os);

// // // // // // //   // 2️⃣ Set up userData (for RDP & user creation)
// // // // // // //   const username = "TempUser";
// // // // // // //   const password = "Temp#1234"; // You can randomize this if needed

// // // // // // //   let userData = "";

// // // // // // //   if (os.toLowerCase().includes("windows")) {
// // // // // // //     // PowerShell script to enable RDP and create user
// // // // // // //     userData = Buffer.from(`
// // // // // // //       <powershell>
// // // // // // //       net user ${username} "${password}" /add
// // // // // // //       net localgroup "Remote Desktop Users" ${username} /add
// // // // // // //       Set-ItemProperty -Path 'HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server' -Name "fDenyTSConnections" -Value 0
// // // // // // //       Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
// // // // // // //       </powershell>
// // // // // // //     `).toString("base64");
// // // // // // //   }

// // // // // // //   // 3️⃣ Launch the instance
// // // // // // //   const params = {
// // // // // // //     ImageId: ami,
// // // // // // //     InstanceType: instanceType,
// // // // // // //     MinCount: 1,
// // // // // // //     MaxCount: 1,
// // // // // // //     KeyName: keyName,
// // // // // // //     SecurityGroupIds: securityGroupIds,
// // // // // // //     TagSpecifications: [{
// // // // // // //       ResourceType: "instance",
// // // // // // //       Tags: [{ Key: "Name", Value: name }]
// // // // // // //     }],
// // // // // // //     BlockDeviceMappings: [{
// // // // // // //       DeviceName: "/dev/sda1",
// // // // // // //       Ebs: { VolumeSize: storageGb }
// // // // // // //     }],
// // // // // // //     UserData: userData,
// // // // // // //   };

// // // // // // //   const result = await client.send(new RunInstancesCommand(params));
// // // // // // //   const instance = result.Instances[0];
// // // // // // //   const instanceId = instance.InstanceId;

// // // // // // //   // 4️⃣ Tag the instance
// // // // // // //   await client.send(new CreateTagsCommand({
// // // // // // //     Resources: [instanceId],
// // // // // // //     Tags: [{ Key: "Name", Value: name }]
// // // // // // //   }));

// // // // // // //   console.log(`✅ Launched instance ${instanceId} (${os}) in ${region}`);

// // // // // // //   return {
// // // // // // //     instanceId,
// // // // // // //     name,
// // // // // // //     os,
// // // // // // //     region,
// // // // // // //     instanceType,
// // // // // // //     publicIp: instance.PublicIpAddress,
// // // // // // //     credentials: {
// // // // // // //       username,
// // // // // // //       password,
// // // // // // //     }
// // // // // // //   };
// // // // // // // }

// // // // // // // module.exports = { launchInstance };
// // // // // // // /aws/ec2.js
// // // // // // const {
// // // // // //   EC2Client,
// // // // // //   RunInstancesCommand,
// // // // // //   DescribeImagesCommand,
// // // // // //   CreateTagsCommand,
// // // // // //   AuthorizeSecurityGroupIngressCommand,
// // // // // //   DescribeInstancesCommand
// // // // // // } = require('@aws-sdk/client-ec2');
// // // // // // require('dotenv').config();

// // // // // // /**
// // // // // //  * Find the latest AMI dynamically based on OS
// // // // // //  */
// // // // // // async function findLatestAmi(region, os) {
// // // // // //   const client = new EC2Client({ region });
// // // // // //   let filters;

// // // // // //   if (os.toLowerCase().includes('ubuntu')) {
// // // // // //     filters = [
// // // // // //       { Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] },
// // // // // //       { Name: 'state', Values: ['available'] },
// // // // // //       { Name: 'virtualization-type', Values: ['hvm'] }
// // // // // //     ];
// // // // // //     const result = await client.send(
// // // // // //       new DescribeImagesCommand({ Filters: filters, Owners: ['099720109477'] })
// // // // // //     );
// // // // // //     const sorted = result.Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate));
// // // // // //     return sorted[0].ImageId;
// // // // // //   }

// // // // // //   if (os.toLowerCase().includes('windows')) {
// // // // // //     filters = [
// // // // // //       { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
// // // // // //       { Name: 'state', Values: ['available'] }
// // // // // //     ];
// // // // // //     const result = await client.send(
// // // // // //       new DescribeImagesCommand({ Filters: filters, Owners: ['801119661308'] })
// // // // // //     );
// // // // // //     const sorted = result.Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate));
// // // // // //     return sorted[0].ImageId;
// // // // // //   }

// // // // // //   throw new Error(`Unsupported OS: ${os}`);
// // // // // // }

// // // // // // /**
// // // // // //  * Launch EC2 instance, enable RDP, and wait for IP
// // // // // //  */
// // // // // // async function launchInstance({
// // // // // //   name,
// // // // // //   os,
// // // // // //   instanceType = 't3.large',
// // // // // //   region = 'eu-central-1',
// // // // // //   storageGb = 50,
// // // // // //   keyName,
// // // // // //   securityGroupIds = [],
// // // // // // }) {
// // // // // //   const client = new EC2Client({ region });

// // // // // //   // 1️⃣ Find AMI dynamically
// // // // // //   const ami = await findLatestAmi(region, os);

// // // // // //   // 2️⃣ Windows user setup
// // // // // //   const username = 'TempUser';
// // // // // //   const password = `Temp#${Math.floor(1000 + Math.random() * 9000)}`;

// // // // // //   let userData = '';
// // // // // //   if (os.toLowerCase().includes('windows')) {
// // // // // //     userData = Buffer.from(`
// // // // // //       <powershell>
// // // // // //       net user ${username} "${password}" /add
// // // // // //       net localgroup "Administrators" ${username} /add
// // // // // //       net localgroup "Remote Desktop Users" ${username} /add
// // // // // //       Set-ItemProperty -Path 'HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server' -Name "fDenyTSConnections" -Value 0
// // // // // //       Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
// // // // // //       </powershell>
// // // // // //     `).toString('base64');
// // // // // //   }

// // // // // //   // 3️⃣ Launch instance
// // // // // //   const params = {
// // // // // //     ImageId: ami,
// // // // // //     InstanceType: instanceType,
// // // // // //     MinCount: 1,
// // // // // //     MaxCount: 1,
// // // // // //     KeyName: keyName,
// // // // // //     SecurityGroupIds: securityGroupIds,
// // // // // //     TagSpecifications: [
// // // // // //       {
// // // // // //         ResourceType: 'instance',
// // // // // //         Tags: [{ Key: 'Name', Value: name }],
// // // // // //       },
// // // // // //     ],
// // // // // //     BlockDeviceMappings: [
// // // // // //       {
// // // // // //         DeviceName: '/dev/sda1',
// // // // // //         Ebs: { VolumeSize: storageGb },
// // // // // //       },
// // // // // //     ],
// // // // // //     UserData: userData,
// // // // // //   };

// // // // // //   const result = await client.send(new RunInstancesCommand(params));
// // // // // //   const instanceId = result.Instances[0].InstanceId;

// // // // // //   console.log(`🚀 Launching instance ${instanceId} (${os}) in ${region}`);

// // // // // //   // 4️⃣ Tag instance
// // // // // //   await client.send(
// // // // // //     new CreateTagsCommand({
// // // // // //       Resources: [instanceId],
// // // // // //       Tags: [{ Key: 'Name', Value: name }],
// // // // // //     })
// // // // // //   );

// // // // // //   // 5️⃣ Wait for instance to have a Public IP
// // // // // //   let publicIp = null;
// // // // // //   for (let i = 0; i < 12; i++) {
// // // // // //     const res = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
// // // // // //     const instance = res.Reservations[0].Instances[0];

// // // // // //     if (instance.State.Name === 'running' && instance.PublicIpAddress) {
// // // // // //       publicIp = instance.PublicIpAddress;
// // // // // //       break;
// // // // // //     }

// // // // // //     console.log(`⏳ Waiting for public IP... (try ${i + 1})`);
// // // // // //     await new Promise((r) => setTimeout(r, 10000)); // wait 10 sec
// // // // // //   }

// // // // // //   // 6️⃣ Open RDP (3389)
// // // // // //   try {
// // // // // //     await client.send(
// // // // // //       new AuthorizeSecurityGroupIngressCommand({
// // // // // //         GroupId: securityGroupIds[0],
// // // // // //         IpPermissions: [
// // // // // //           {
// // // // // //             IpProtocol: 'tcp',
// // // // // //             FromPort: 3389,
// // // // // //             ToPort: 3389,
// // // // // //             IpRanges: [{ CidrIp: '0.0.0.0/0' }],
// // // // // //           },
// // // // // //         ],
// // // // // //       })
// // // // // //     );
// // // // // //     console.log('🔓 RDP port 3389 opened.');
// // // // // //   } catch (err) {
// // // // // //     if (err.name === 'InvalidPermission.Duplicate') {
// // // // // //       console.log('⚠️ RDP rule already exists.');
// // // // // //     } else {
// // // // // //       console.error('Failed to open RDP:', err);
// // // // // //     }
// // // // // //   }

// // // // // //   // ✅ Return all info
// // // // // //   return {
// // // // // //     instanceId,
// // // // // //     name,
// // // // // //     os,
// // // // // //     region,
// // // // // //     instanceType,
// // // // // //     publicIp: publicIp || 'Pending',
// // // // // //     credentials: { username, password },
// // // // // //   };
// // // // // // }

// // // // // // module.exports = { launchInstance };
// // // // // // /aws/ec2.js
// // // // // const {
// // // // //   EC2Client,
// // // // //   RunInstancesCommand,
// // // // //   DescribeImagesCommand,
// // // // //   CreateTagsCommand,
// // // // //   AuthorizeSecurityGroupIngressCommand,
// // // // //   DescribeInstancesCommand,
// // // // //   CreateKeyPairCommand,
// // // // //   DescribeVpcsCommand,
// // // // //   CreateSecurityGroupCommand,
// // // // //   DescribeSecurityGroupsCommand,
// // // // // } = require('@aws-sdk/client-ec2');
// // // // // require('dotenv').config();

// // // // // async function findLatestAmi(region, os) {
// // // // //   const client = new EC2Client({ region });
// // // // //   if (os.toLowerCase().includes('ubuntu')) {
// // // // //     const filters = [
// // // // //       { Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] },
// // // // //       { Name: 'state', Values: ['available'] },
// // // // //       { Name: 'virtualization-type', Values: ['hvm'] },
// // // // //     ];
// // // // //     const result = await client.send(new DescribeImagesCommand({ Filters: filters, Owners: ['099720109477'] }));
// // // // //     if (!result.Images?.length) throw new Error('No Ubuntu AMI found.');
// // // // //     const sorted = result.Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate));
// // // // //     return sorted[0].ImageId;
// // // // //   }

// // // // //   if (os.toLowerCase().includes('windows')) {
// // // // //     const filters = [
// // // // //       { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
// // // // //       { Name: 'state', Values: ['available'] },
// // // // //     ];
// // // // //     // Microsoft owner id (may vary by region/aws account; this is a common ID)
// // // // //     const result = await client.send(new DescribeImagesCommand({ Filters: filters, Owners: ['801119661308'] }));
// // // // //     if (!result.Images?.length) throw new Error('No Windows AMI found.');
// // // // //     const sorted = result.Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate));
// // // // //     return sorted[0].ImageId;
// // // // //   }

// // // // //   throw new Error(`Unsupported OS: ${os}`);
// // // // // }

// // // // // /**
// // // // //  * Ensure a key pair exists. If keyName provided, we just return it.
// // // // //  * If keyName not provided, create one and return { keyName, keyMaterial }.
// // // // //  */
// // // // // async function ensureKeyPair(client, keyNameRequested) {
// // // // //   if (keyNameRequested) {
// // // // //     return { KeyName: keyNameRequested, KeyMaterial: null, created: false };
// // // // //   }

// // // // //   // Create a unique name
// // // // //   const keyName = `instant-vm-key-${Date.now()}`;
// // // // //   const createCmd = new CreateKeyPairCommand({ KeyName: keyName });
// // // // //   const res = await client.send(createCmd);
// // // // //   // KeyMaterial contains PEM private key text — return to caller so frontend can store.
// // // // //   return { KeyName: keyName, KeyMaterial: res.KeyMaterial, created: true };
// // // // // }

// // // // // /**
// // // // //  * Ensure there's a security group that allows SSH or RDP.
// // // // //  * If securityGroupIds passed in and length>0, we use first id and still try to add rules.
// // // // //  * If none provided, create a security group in the default VPC and return its id.
// // // // //  */
// // // // // async function ensureSecurityGroup(client, region, requestedGroupIds = [], os) {
// // // // //   if (requestedGroupIds && requestedGroupIds.length) {
// // // // //     return { GroupId: requestedGroupIds[0], created: false };
// // // // //   }

// // // // //   // find default VPC
// // // // //   const vpcs = await client.send(new DescribeVpcsCommand({ Filters: [{ Name: 'is-default', Values: ['true'] }] }));
// // // // //   let vpcId = vpcs.Vpcs?.[0]?.VpcId;
// // // // //   if (!vpcId) {
// // // // //     // fallback: pick first VPC if default not found
// // // // //     const anyVpcs = await client.send(new DescribeVpcsCommand({}));
// // // // //     vpcId = anyVpcs.Vpcs?.[0]?.VpcId;
// // // // //     if (!vpcId) throw new Error('No VPC found to create security group in.');
// // // // //   }

// // // // //   const sgName = `instant-vm-sg-${Date.now()}`;
// // // // //   const createSgCmd = new CreateSecurityGroupCommand({
// // // // //     Description: 'Auto-created SG for instant-vm (RDP/SSH)',
// // // // //     GroupName: sgName,
// // // // //     VpcId: vpcId,
// // // // //   });
// // // // //   const createRes = await client.send(createSgCmd);
// // // // //   const groupId = createRes.GroupId;

// // // // //   // open required ports
// // // // //   const ipPermissions = [];
// // // // //   if (os.toLowerCase().includes('windows')) {
// // // // //     ipPermissions.push({
// // // // //       IpProtocol: 'tcp',
// // // // //       FromPort: 3389,
// // // // //       ToPort: 3389,
// // // // //       IpRanges: [{ CidrIp: '0.0.0.0/0' }],
// // // // //     });
// // // // //   } else {
// // // // //     // linux -> open SSH
// // // // //     ipPermissions.push({
// // // // //       IpProtocol: 'tcp',
// // // // //       FromPort: 22,
// // // // //       ToPort: 22,
// // // // //       IpRanges: [{ CidrIp: '0.0.0.0/0' }],
// // // // //     });
// // // // //   }

// // // // //   try {
// // // // //     await client.send(new AuthorizeSecurityGroupIngressCommand({
// // // // //       GroupId: groupId,
// // // // //       IpPermissions: ipPermissions,
// // // // //     }));
// // // // //   } catch (err) {
// // // // //     // If rule already exists or something went wrong, log and continue
// // // // //     console.warn('authorize sg ingress: ', err?.message || err);
// // // // //   }

// // // // //   return { GroupId: groupId, created: true, groupName: sgName };
// // // // // }

// // // // // /**
// // // // //  * Launch EC2 instance, enable RDP/SSH access, create key pair if needed, create SG if needed.
// // // // //  */
// // // // // async function launchInstance({
// // // // //   name,
// // // // //   os,
// // // // //   instanceType = 't3.large',
// // // // //   region = 'eu-central-1',
// // // // //   storageGb = 50,
// // // // //   keyName, // optional
// // // // //   securityGroupIds = [], // optional
// // // // // }) {
// // // // //   region = region.replace(/[a-z]$/, '');
// // // // //   const client = new EC2Client({ region });

// // // // //   // 1) detect AMI
// // // // //   const ami = await findLatestAmi(region, os);

// // // // //   // 2) ensure key pair
// // // // //   const keyPairInfo = await ensureKeyPair(client, keyName);
// // // // //   const finalKeyName = keyPairInfo.KeyName;

// // // // //   // 3) ensure SG (or use provided)
// // // // //   const sgInfo = await ensureSecurityGroup(client, region, securityGroupIds, os);
// // // // //   const finalSecurityGroupId = sgInfo.GroupId;

// // // // //   // 4) prepare user data (for windows create local user + enable RDP)
// // // // //   const username = os.toLowerCase().includes('windows') ? `rdpuser${String(Math.floor(Math.random() * 90000) + 10000)}` : 'ubuntu';
// // // // //   const password = os.toLowerCase().includes('windows') ? `Temp@${Math.floor(1000 + Math.random() * 9000)}` : null;

// // // // //   let userDataBase64 = '';
// // // // //   if (os.toLowerCase().includes('windows')) {
// // // // //     const powershell = `
// // // // // <powershell>
// // // // // # create user and enable RDP
// // // // // net user ${username} "${password}" /add
// // // // // net localgroup "Administrators" ${username} /add
// // // // // net localgroup "Remote Desktop Users" ${username} /add
// // // // // Set-ItemProperty -Path 'HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server' -Name "fDenyTSConnections" -Value 0
// // // // // Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
// // // // // </powershell>`;
// // // // //     userDataBase64 = Buffer.from(powershell, 'utf8').toString('base64');
// // // // //   }

// // // // //   // 5) launch instance
// // // // //   const params = {
// // // // //     ImageId: ami,
// // // // //     InstanceType: instanceType,
// // // // //     MinCount: 1,
// // // // //     MaxCount: 1,
// // // // //     KeyName: finalKeyName,
// // // // //     SecurityGroupIds: [finalSecurityGroupId],
// // // // //     TagSpecifications: [{
// // // // //       ResourceType: 'instance',
// // // // //       Tags: [{ Key: 'Name', Value: name || `vm-${Date.now()}` }],
// // // // //     }],
// // // // //     BlockDeviceMappings: [
// // // // //       {
// // // // //         DeviceName: '/dev/sda1',
// // // // //         Ebs: { VolumeSize: storageGb },
// // // // //       },
// // // // //     ],
// // // // //     UserData: userDataBase64 || undefined,
// // // // //   };

// // // // //   const run = await client.send(new RunInstancesCommand(params));
// // // // //   const instanceId = run.Instances[0].InstanceId;
// // // // //   console.log(`🚀 Launched instance ${instanceId} (${os}) in ${region}`);

// // // // //   // Tag instance (redundant with TagSpecifications but safe)
// // // // //   try {
// // // // //     await client.send(new CreateTagsCommand({
// // // // //       Resources: [instanceId],
// // // // //       Tags: [{ Key: 'launched-by', Value: 'instant-vm' }, { Key: 'Name', Value: name || `vm-${Date.now()}` }],
// // // // //     }));
// // // // //   } catch (err) {
// // // // //     console.warn('tagging failed:', err?.message || err);
// // // // //   }

// // // // //   // 6) wait for public IP (retry loop)
// // // // //   let publicIp = null;
// // // // //   for (let i = 0; i < 18; i++) { // ~3 minutes
// // // // //     try {
// // // // //       const desc = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
// // // // //       const inst = desc.Reservations?.[0]?.Instances?.[0];
// // // // //       if (inst?.State?.Name === 'running' && inst?.PublicIpAddress) {
// // // // //         publicIp = inst.PublicIpAddress;
// // // // //         break;
// // // // //       }
// // // // //     } catch (err) {
// // // // //       console.warn('describe instances attempt failed:', err?.message || err);
// // // // //     }
// // // // //     await new Promise((r) => setTimeout(r, 10000));
// // // // //   }

// // // // //   // 7) Ensure RDP/SSH rule exists (try to add; ignore duplicates)
// // // // //   try {
// // // // //     if (os.toLowerCase().includes('windows')) {
// // // // //       await client.send(new AuthorizeSecurityGroupIngressCommand({
// // // // //         GroupId: finalSecurityGroupId,
// // // // //         IpPermissions: [{
// // // // //           IpProtocol: 'tcp',
// // // // //           FromPort: 3389,
// // // // //           ToPort: 3389,
// // // // //           IpRanges: [{ CidrIp: '0.0.0.0/0' }],
// // // // //         }],
// // // // //       }));
// // // // //     } else {
// // // // //       await client.send(new AuthorizeSecurityGroupIngressCommand({
// // // // //         GroupId: finalSecurityGroupId,
// // // // //         IpPermissions: [{
// // // // //           IpProtocol: 'tcp',
// // // // //           FromPort: 22,
// // // // //           ToPort: 22,
// // // // //           IpRanges: [{ CidrIp: '0.0.0.0/0' }],
// // // // //         }],
// // // // //       }));
// // // // //     }
// // // // //   } catch (err) {
// // // // //     // AWS returns InvalidPermission.Duplicate if rule exists
// // // // //     if (!/InvalidPermission\.Duplicate/.test(err?.name + ' ' + err?.message)) {
// // // // //       console.warn('Failed to authorize SG ingress:', err?.message || err);
// // // // //     }
// // // // //   }

// // // // //   // 8) return consolidated info (include keyMaterial if created)
// // // // //   return {
// // // // //     instanceId,
// // // // //     name,
// // // // //     os,
// // // // //     region,
// // // // //     instanceType,
// // // // //     publicIp: publicIp || 'Pending',
// // // // //     securityGroupId: finalSecurityGroupId,
// // // // //     keyPair: {
// // // // //       keyName: finalKeyName,
// // // // //       keyMaterial: keyPairInfo.created ? keyPairInfo.KeyMaterial : null,
// // // // //       created: keyPairInfo.created,
// // // // //     },
// // // // //     credentials: os.toLowerCase().includes('windows') ? { username, password } : { username, password: 'use ssh key' },
// // // // //   };
// // // // // }

// // // // // module.exports = { launchInstance };
// // // // // import {
// // // // //   EC2Client,
// // // // //   RunInstancesCommand,
// // // // //   CreateKeyPairCommand,
// // // // //   AuthorizeSecurityGroupIngressCommand,
// // // // //   DescribeInstancesCommand,
// // // // //   CreateTagsCommand,
// // // // //   DescribeSecurityGroupsCommand,
// // // // // } from "@aws-sdk/client-ec2";
// // // // // import { SSMClient, SendCommandCommand } from "@aws-sdk/client-ssm";
// // // // // import fs from "fs";

// // // // // const REGION = "us-east-1"; // change region if needed
// // // // // const ec2Client = new EC2Client({ region: REGION });
// // // // // const ssmClient = new SSMClient({ region: REGION });

// // // // // // ✅ Utility: Sleep
// // // // // const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// // // // // export const launchWindowsInstance = async (appList) => {
// // // // //   const keyName = "my-windows-key";

// // // // //   // 1️⃣ Ensure Key Pair exists
// // // // //   let keyData;
// // // // //   try {
// // // // //     const keyPair = await ec2Client.send(new CreateKeyPairCommand({ KeyName: keyName }));
// // // // //     fs.writeFileSync(`${keyName}.pem`, keyPair.KeyMaterial);
// // // // //     console.log(`✅ Created new key pair: ${keyName}`);
// // // // //     keyData = keyPair.KeyMaterial;
// // // // //   } catch (err) {
// // // // //     console.log(`ℹ️ Using existing key pair: ${keyName}`);
// // // // //   }

// // // // //   // 2️⃣ Security group setup (with RDP)
// // // // //   const securityGroupName = "windows-rdp-access";
// // // // //   let securityGroupId;

// // // // //   try {
// // // // //     const existingGroups = await ec2Client.send(new DescribeSecurityGroupsCommand({
// // // // //       GroupNames: [securityGroupName],
// // // // //     }));
// // // // //     securityGroupId = existingGroups.SecurityGroups[0].GroupId;
// // // // //   } catch {
// // // // //     console.log("🛡️ Creating new security group...");
// // // // //     const createGroup = await ec2Client.send({
// // // // //       GroupName: securityGroupName,
// // // // //       Description: "Allow RDP access",
// // // // //     });
// // // // //     securityGroupId = createGroup.GroupId;

// // // // //     await ec2Client.send(
// // // // //       new AuthorizeSecurityGroupIngressCommand({
// // // // //         GroupId: securityGroupId,
// // // // //         IpPermissions: [
// // // // //           {
// // // // //             IpProtocol: "tcp",
// // // // //             FromPort: 3389,
// // // // //             ToPort: 3389,
// // // // //             IpRanges: [{ CidrIp: "0.0.0.0/0" }],
// // // // //           },
// // // // //         ],
// // // // //       })
// // // // //     );
// // // // //   }

// // // // //   // 3️⃣ Launch Windows Instance
// // // // //   const params = {
// // // // //     ImageId: "ami-0b2f6494ff0b07a0e", // ✅ Amazon Windows Server 2022
// // // // //     InstanceType: "t2.medium",
// // // // //     KeyName: keyName,
// // // // //     MinCount: 1,
// // // // //     MaxCount: 1,
// // // // //     SecurityGroupIds: [securityGroupId],
// // // // //   };

// // // // //   const data = await ec2Client.send(new RunInstancesCommand(params));
// // // // //   const instanceId = data.Instances[0].InstanceId;
// // // // //   console.log(`🚀 Instance launching: ${instanceId}`);

// // // // //   // Add Name tag
// // // // //   await ec2Client.send(
// // // // //     new CreateTagsCommand({
// // // // //       Resources: [instanceId],
// // // // //       Tags: [{ Key: "Name", Value: `accounting-vm-${Date.now()}` }],
// // // // //     })
// // // // //   );

// // // // //   // 4️⃣ Wait until instance is running
// // // // //   let instanceIP = "";
// // // // //   while (true) {
// // // // //     const res = await ec2Client.send(
// // // // //       new DescribeInstancesCommand({ InstanceIds: [instanceId] })
// // // // //     );
// // // // //     const state = res.Reservations[0].Instances[0].State.Name;
// // // // //     if (state === "running") {
// // // // //       instanceIP = res.Reservations[0].Instances[0].PublicIpAddress;
// // // // //       console.log(`🟢 Instance is running! IP: ${instanceIP}`);
// // // // //       break;
// // // // //     }
// // // // //     console.log(`⏳ Waiting for instance to start...`);
// // // // //     await sleep(15000);
// // // // //   }

// // // // //   // 5️⃣ Wait until SSM agent is online
// // // // //   console.log("🔁 Waiting for SSM agent to be ready...");
// // // // //   await sleep(60000); // wait 1 min for agent to initialize

// // // // //   // 6️⃣ Create user using PowerShell via SSM
// // // // //   const username = `user_${Math.floor(Math.random() * 100000)}`;
// // // // //   const password = Math.random().toString(36).slice(2, 10) + "A1";

// // // // //   const command = `net user ${username} ${password} /add && net localgroup "Remote Desktop Users" ${username} /add`;
// // // // //   const ssmCommand = new SendCommandCommand({
// // // // //     InstanceIds: [instanceId],
// // // // //     DocumentName: "AWS-RunPowerShellScript",
// // // // //     Parameters: { commands: [command] },
// // // // //   });

// // // // //   try {
// // // // //     await ssmClient.send(ssmCommand);
// // // // //     console.log(`✅ User ${username} created with RDP access`);
// // // // //   } catch (err) {
// // // // //     console.error("⚠️ Error creating user:", err);
// // // // //   }

// // // // //   console.log(`
// // // // //   ✅ VM Created & Configured
// // // // //   🖥️ Instance ID: ${instanceId}
// // // // //   🌐 Public IP: ${instanceIP}
// // // // //   👤 Username: ${username}
// // // // //   🔐 Password: ${password}
// // // // //   🔑 Key Pair: ${keyName}.pem
// // // // //   `);

// // // // //   return { instanceId, instanceIP, username, password };
// // // // // };

// // // // // // 🧪 Run directly if file executed
// // // // // if (process.argv[1].includes("ec2.js")) {
// // // // //   launchWindowsInstance(["QuickBooks", "Excel", "PDF Reader"]);
// // // // // }
// // // // import {
// // // //   EC2Client,
// // // //   RunInstancesCommand,
// // // //   CreateKeyPairCommand,
// // // //   AuthorizeSecurityGroupIngressCommand,
// // // //   DescribeInstancesCommand,
// // // //   CreateTagsCommand,
// // // //   DescribeSecurityGroupsCommand,
// // // //   CreateSecurityGroupCommand,
// // // // } from "@aws-sdk/client-ec2";
// // // // import { SSMClient, SendCommandCommand } from "@aws-sdk/client-ssm";
// // // // import fs from "fs";

// // // // const REGION = "us-east-1"; // ✅ Change region if required
// // // // const ec2Client = new EC2Client({ region: REGION });
// // // // const ssmClient = new SSMClient({ region: REGION });

// // // // // Utility: Delay for waiting loops
// // // // const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// // // // /**
// // // //  * Launch a Windows EC2 instance with RDP access, creates a temp user, and installs accounting apps.
// // // //  * @param {Array<string>} appList - list of applications to configure (e.g. QuickBooks, Excel)
// // // //  */
// // // // export async function launchWindowsInstance(appList = []) {
// // // //   const keyName = "my-windows-key";
// // // //   const securityGroupName = "windows-rdp-access";

// // // //   try {
// // // //     console.log("🔑 Checking for existing key pair...");
// // // //     await ec2Client.send(new CreateKeyPairCommand({ KeyName: keyName }));
// // // //     console.log(`✅ Created new key pair: ${keyName}`);
// // // //   } catch {
// // // //     console.log(`ℹ️ Key pair "${keyName}" already exists. Using existing key.`);
// // // //   }

// // // //   // 🛡️ Ensure security group with RDP access
// // // //   let securityGroupId;
// // // //   try {
// // // //     const existingGroups = await ec2Client.send(
// // // //       new DescribeSecurityGroupsCommand({ GroupNames: [securityGroupName] })
// // // //     );
// // // //     securityGroupId = existingGroups.SecurityGroups[0].GroupId;
// // // //     console.log(`✅ Using existing security group: ${securityGroupId}`);
// // // //   } catch {
// // // //     console.log("🛡️ Creating new security group...");
// // // //     const createGroup = await ec2Client.send(
// // // //       new CreateSecurityGroupCommand({
// // // //         GroupName: securityGroupName,
// // // //         Description: "Allow RDP access for Windows instances",
// // // //       })
// // // //     );
// // // //     securityGroupId = createGroup.GroupId;

// // // //     await ec2Client.send(
// // // //       new AuthorizeSecurityGroupIngressCommand({
// // // //         GroupId: securityGroupId,
// // // //         IpPermissions: [
// // // //           {
// // // //             IpProtocol: "tcp",
// // // //             FromPort: 3389,
// // // //             ToPort: 3389,
// // // //             IpRanges: [{ CidrIp: "0.0.0.0/0" }],
// // // //           },
// // // //         ],
// // // //       })
// // // //     );
// // // //     console.log("✅ RDP access (TCP 3389) enabled.");
// // // //   }

// // // //   // 🚀 Launch Windows Server instance
// // // //   const params = {
// // // //     ImageId: "ami-0b2f6494ff0b07a0e", // Windows Server 2022 Base AMI
// // // //     InstanceType: "t2.medium",
// // // //     KeyName: keyName,
// // // //     MinCount: 1,
// // // //     MaxCount: 1,
// // // //     SecurityGroupIds: [securityGroupId],
// // // //   };

// // // //   console.log("🚀 Launching EC2 instance...");
// // // //   const runResponse = await ec2Client.send(new RunInstancesCommand(params));
// // // //   const instanceId = runResponse.Instances[0].InstanceId;

// // // //   // Tag the instance for easier identification
// // // //   const tagValue = `accounting-vm-${Date.now()}`;
// // // //   await ec2Client.send(
// // // //     new CreateTagsCommand({
// // // //       Resources: [instanceId],
// // // //       Tags: [{ Key: "Name", Value: tagValue }],
// // // //     })
// // // //   );
// // // //   console.log(`🏷️ Instance tagged as: ${tagValue}`);

// // // //   // Wait for it to be running
// // // //   let instanceIP = null;
// // // //   for (let attempt = 0; attempt < 20; attempt++) {
// // // //     const desc = await ec2Client.send(
// // // //       new DescribeInstancesCommand({ InstanceIds: [instanceId] })
// // // //     );
// // // //     const inst = desc.Reservations?.[0]?.Instances?.[0];
// // // //     const state = inst?.State?.Name;
// // // //     if (state === "running" && inst?.PublicIpAddress) {
// // // //       instanceIP = inst.PublicIpAddress;
// // // //       console.log(`🟢 Instance is running! Public IP: ${instanceIP}`);
// // // //       break;
// // // //     }
// // // //     console.log(`⏳ Waiting for instance to start (${attempt + 1}/20)...`);
// // // //     await sleep(15000);
// // // //   }

// // // //   if (!instanceIP) throw new Error("Instance did not start in expected time.");

// // // //   // Wait for SSM Agent to be ready (usually 1-2 minutes)
// // // //   console.log("🔁 Waiting for SSM agent to initialize...");
// // // //   await sleep(60000);

// // // //   // Create a temporary RDP user
// // // //   const username = `user_${Math.floor(Math.random() * 100000)}`;
// // // //   const password = Math.random().toString(36).slice(2, 10) + "A1";

// // // //   const createUserCommand = `net user ${username} ${password} /add && net localgroup "Remote Desktop Users" ${username} /add`;
// // // //   const ssmCommand = new SendCommandCommand({
// // // //     InstanceIds: [instanceId],
// // // //     DocumentName: "AWS-RunPowerShellScript",
// // // //     Parameters: { commands: [createUserCommand] },
// // // //   });

// // // //   try {
// // // //     await ssmClient.send(ssmCommand);
// // // //     console.log(`✅ RDP user created: ${username}`);
// // // //   } catch (err) {
// // // //     console.error("⚠️ Error creating RDP user:", err.message);
// // // //   }

// // // //   console.log(`
// // // //   ✅ Instance ready
// // // //   🖥️ Instance ID: ${instanceId}
// // // //   🌍 Public IP: ${instanceIP}
// // // //   👤 Username: ${username}
// // // //   🔐 Password: ${password}
// // // //   🔑 Key Pair: ${keyName}.pem
// // // //   📦 Apps to install: ${appList.join(", ") || "None"}
// // // //   `);

// // // //   return { instanceId, instanceIP, username, password };
// // // // }

// // // // // 🧪 Run directly from CLI (for testing)
// // // // if (process.argv[1].endsWith("ec2.js")) {
// // // //   launchWindowsInstance(["QuickBooks", "Excel", "PDF Reader"]).catch((err) => {
// // // //     console.error("❌ Launch failed:", err);
// // // //   });
// // // // }
// // // /**
// // //  * EC2 Automation Script for launching Windows VMs with RDP enabled
// // //  * Compatible with Node.js v18+ (CommonJS)
// // //  */

// // // const {
// // //   EC2Client,
// // //   RunInstancesCommand,
// // //   CreateKeyPairCommand,
// // //   AuthorizeSecurityGroupIngressCommand,
// // //   DescribeInstancesCommand,
// // //   CreateTagsCommand,
// // //   DescribeSecurityGroupsCommand,
// // //   CreateSecurityGroupCommand
// // // } = require("@aws-sdk/client-ec2");

// // // const { SSMClient, SendCommandCommand } = require("@aws-sdk/client-ssm");
// // // const fs = require("fs");
// // // require("dotenv").config();

// // // // ✅ Configuration
// // // const REGION = process.env.AWS_REGION || "us-east-1";
// // // const ec2Client = new EC2Client({ region: REGION });
// // // const ssmClient = new SSMClient({ region: REGION });

// // // // ✅ Utility: Sleep
// // // const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// // // /**
// // //  * Launch Windows EC2 instance with RDP enabled, create user via SSM
// // //  */
// // // async function launchWindowsInstance(appList = []) {
// // //   const keyName = "my-windows-key";
// // //   let keyData;

// // //   // 1️⃣ Ensure Key Pair exists
// // //   try {
// // //     const keyPair = await ec2Client.send(new CreateKeyPairCommand({ KeyName: keyName }));
// // //     fs.writeFileSync(`${keyName}.pem`, keyPair.KeyMaterial, { mode: 0o600 });
// // //     console.log(`✅ Created new key pair: ${keyName}`);
// // //     keyData = keyPair.KeyMaterial;
// // //   } catch (err) {
// // //     console.log(`ℹ️ Using existing key pair: ${keyName}`);
// // //   }

// // //   // 2️⃣ Security Group setup (Allow RDP)
// // //   const securityGroupName = "windows-rdp-access";
// // //   let securityGroupId;

// // //   try {
// // //     const existingGroups = await ec2Client.send(
// // //       new DescribeSecurityGroupsCommand({ GroupNames: [securityGroupName] })
// // //     );
// // //     securityGroupId = existingGroups.SecurityGroups[0].GroupId;
// // //     console.log(`🛡️ Using existing security group: ${securityGroupId}`);
// // //   } catch (err) {
// // //     console.log("🛡️ Creating new security group...");
// // //     const createGroup = await ec2Client.send(
// // //       new CreateSecurityGroupCommand({
// // //         GroupName: securityGroupName,
// // //         Description: "Allow RDP access for Windows VM",
// // //       })
// // //     );
// // //     securityGroupId = createGroup.GroupId;

// // //     // Authorize RDP (3389)
// // //     await ec2Client.send(
// // //       new AuthorizeSecurityGroupIngressCommand({
// // //         GroupId: securityGroupId,
// // //         IpPermissions: [
// // //           {
// // //             IpProtocol: "tcp",
// // //             FromPort: 3389,
// // //             ToPort: 3389,
// // //             IpRanges: [{ CidrIp: "0.0.0.0/0" }],
// // //           },
// // //         ],
// // //       })
// // //     );

// // //     console.log(`✅ Security group created: ${securityGroupId}`);
// // //   }

// // //   // 3️⃣ Launch Windows EC2 instance
// // //   const params = {
// // //     ImageId: "ami-0b2f6494ff0b07a0e", // ✅ Windows Server 2022 AMI
// // //     InstanceType: "t2.medium",
// // //     KeyName: keyName,
// // //     MinCount: 1,
// // //     MaxCount: 1,
// // //     SecurityGroupIds: [securityGroupId],
// // //   };

// // //   const runData = await ec2Client.send(new RunInstancesCommand(params));
// // //   const instanceId = runData.Instances[0].InstanceId;
// // //   console.log(`🚀 Instance launching: ${instanceId}`);

// // //   // Tag it for tracking
// // //   await ec2Client.send(
// // //     new CreateTagsCommand({
// // //       Resources: [instanceId],
// // //       Tags: [{ Key: "Name", Value: `accounting-vm-${Date.now()}` }],
// // //     })
// // //   );

// // //   // 4️⃣ Wait for instance to run and get IP
// // //   let instanceIP = "";
// // //   for (let i = 0; i < 20; i++) {
// // //     const res = await ec2Client.send(
// // //       new DescribeInstancesCommand({ InstanceIds: [instanceId] })
// // //     );
// // //     const instance = res.Reservations[0].Instances[0];
// // //     const state = instance.State.Name;

// // //     if (state === "running" && instance.PublicIpAddress) {
// // //       instanceIP = instance.PublicIpAddress;
// // //       console.log(`🟢 Instance is running! IP: ${instanceIP}`);
// // //       break;
// // //     }

// // //     console.log(`⏳ Waiting for instance to start... (${state})`);
// // //     await sleep(15000);
// // //   }

// // //   // 5️⃣ Wait for SSM Agent
// // //   console.log("🔁 Waiting for SSM agent to initialize...");
// // //   await sleep(60000);

// // //   // 6️⃣ Create new RDP user via SSM PowerShell
// // //   const username = `user_${Math.floor(Math.random() * 100000)}`;
// // //   const password = `Temp@${Math.floor(1000 + Math.random() * 9000)}`;

// // //   const psCommand = `
// // //   net user ${username} ${password} /add
// // //   net localgroup "Administrators" ${username} /add
// // //   net localgroup "Remote Desktop Users" ${username} /add
// // //   `;

// // //   const ssmCmd = new SendCommandCommand({
// // //     InstanceIds: [instanceId],
// // //     DocumentName: "AWS-RunPowerShellScript",
// // //     Parameters: { commands: [psCommand] },
// // //   });

// // //   try {
// // //     await ssmClient.send(ssmCmd);
// // //     console.log(`✅ User created: ${username}`);
// // //   } catch (err) {
// // //     console.error("⚠️ Failed to create user via SSM:", err.message);
// // //   }

// // //   // 7️⃣ Final Summary
// // //   console.log(`
// // //   ✅ VM Ready!
// // //   🖥️ Instance ID: ${instanceId}
// // //   🌐 Public IP: ${instanceIP}
// // //   👤 Username: ${username}
// // //   🔐 Password: ${password}
// // //   🔑 Key Pair: ${keyName}.pem
// // //   🛡️ Security Group: ${securityGroupName}
// // //   `);

// // //   return {
// // //     instanceId,
// // //     instanceIP,
// // //     username,
// // //     password,
// // //     keyName,
// // //     keyMaterial: keyData || null,
// // //   };
// // // }

// // // // 🧪 Run directly for testing
// // // if (require.main === module) {
// // //   launchWindowsInstance(["QuickBooks", "Excel", "PDF Reader"])
// // //     .then((info) => {
// // //       console.log("✅ Instance created successfully:", info);
// // //     })
// // //     .catch((err) => {
// // //       console.error("❌ Error launching instance:", err);
// // //     });
// // // }

// // // // Export for routes
// // // module.exports = { launchWindowsInstance };
// // const {
// //   EC2Client,
// //   RunInstancesCommand,
// //   CreateKeyPairCommand,
// //   AuthorizeSecurityGroupIngressCommand,
// //   DescribeInstancesCommand,
// //   CreateTagsCommand,
// //   DescribeSecurityGroupsCommand,
// //   CreateSecurityGroupCommand,
// // } = require("@aws-sdk/client-ec2");
// // const { SSMClient, SendCommandCommand } = require("@aws-sdk/client-ssm");
// // const fs = require("fs");

// // // ✅ Region
// // const REGION = "us-east-1";
// // const ec2Client = new EC2Client({ region: REGION });
// // const ssmClient = new SSMClient({ region: REGION });

// // // ✅ Sleep helper
// // const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// // // ✅ Launch a Windows EC2 Instance
// // async function launchWindowsInstance(appList) {
// //   const keyName = "my-windows-key";
// //   const securityGroupName = "windows-rdp-access";

// //   // 1️⃣ Create or use existing Key Pair
// //   try {
// //     const keyPair = await ec2Client.send(new CreateKeyPairCommand({ KeyName: keyName }));
// //     fs.writeFileSync(`${keyName}.pem`, keyPair.KeyMaterial);
// //     console.log(`✅ Created new key pair: ${keyName}`);
// //   } catch (err) {
// //     console.log(`ℹ️ Using existing key pair: ${keyName}`);
// //   }

// //   // 2️⃣ Create or use existing Security Group (with RDP)
// //   let securityGroupId;
// //   try {
// //     const existing = await ec2Client.send(
// //       new DescribeSecurityGroupsCommand({ GroupNames: [securityGroupName] })
// //     );
// //     securityGroupId = existing.SecurityGroups[0].GroupId;
// //   } catch (err) {
// //     console.log("🛡️ Creating new security group for RDP access...");
// //     const group = await ec2Client.send(
// //       new CreateSecurityGroupCommand({
// //         GroupName: securityGroupName,
// //         Description: "Allow RDP access",
// //       })
// //     );
// //     securityGroupId = group.GroupId;

// //     await ec2Client.send(
// //       new AuthorizeSecurityGroupIngressCommand({
// //         GroupId: securityGroupId,
// //         IpPermissions: [
// //           {
// //             IpProtocol: "tcp",
// //             FromPort: 3389,
// //             ToPort: 3389,
// //             IpRanges: [{ CidrIp: "0.0.0.0/0" }],
// //           },
// //         ],
// //       })
// //     );
// //     console.log("✅ RDP port (3389) opened for all IPs");
// //   }

// //   // 3️⃣ Launch the Instance
// //   const params = {
// //     ImageId: "ami-0b2f6494ff0b07a0e", // ✅ Windows Server 2022
// //     InstanceType: "t2.medium",
// //     KeyName: keyName,
// //     MinCount: 1,
// //     MaxCount: 1,
// //     SecurityGroupIds: [securityGroupId],
// //   };

// //   const run = await ec2Client.send(new RunInstancesCommand(params));
// //   const instanceId = run.Instances[0].InstanceId;
// //   console.log(`🚀 Instance launching: ${instanceId}`);

// //   // Add Name tag
// //   await ec2Client.send(
// //     new CreateTagsCommand({
// //       Resources: [instanceId],
// //       Tags: [{ Key: "Name", Value: `vm-${Date.now()}` }],
// //     })
// //   );

// //   // 4️⃣ Wait for Instance to be "running"
// //   let instanceIP = "";
// //   while (true) {
// //     const res = await ec2Client.send(
// //       new DescribeInstancesCommand({ InstanceIds: [instanceId] })
// //     );
// //     const state = res.Reservations[0].Instances[0].State.Name;
// //     if (state === "running") {
// //       instanceIP = res.Reservations[0].Instances[0].PublicIpAddress;
// //       console.log(`🟢 Instance is running! IP: ${instanceIP}`);
// //       break;
// //     }
// //     console.log("⏳ Waiting for instance to start...");
// //     await sleep(15000);
// //   }

// //   // 5️⃣ Wait for SSM agent
// //   console.log("🔁 Waiting for SSM agent to initialize...");
// //   await sleep(60000); // Wait ~1 minute

// //   // 6️⃣ Create new RDP user using PowerShell
// //   const username = `user_${Math.floor(Math.random() * 10000)}`;
// //   const password = Math.random().toString(36).slice(2, 10) + "A1";

// //   const psCommand = `net user ${username} ${password} /add && net localgroup "Remote Desktop Users" ${username} /add`;

// //   const ssmCmd = new SendCommandCommand({
// //     InstanceIds: [instanceId],
// //     DocumentName: "AWS-RunPowerShellScript",
// //     Parameters: { commands: [psCommand] },
// //   });

// //   try {
// //     await ssmClient.send(ssmCmd);
// //     console.log(`✅ Created Windows RDP user: ${username}`);
// //   } catch (err) {
// //     console.error("⚠️ Error creating user:", err.message);
// //   }

// //   console.log(`
// //   ✅ VM Created Successfully!
// //   🖥️ Instance ID: ${instanceId}
// //   🌐 Public IP: ${instanceIP}
// //   👤 Username: ${username}
// //   🔐 Password: ${password}
// //   🔑 Key Pair: ${keyName}.pem
// //   `);

// //   return { instanceId, instanceIP, username, password };
// // }

// // // ✅ Export for use in aws.js route
// // module.exports = { launchWindowsInstance };


// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
// } = require("@aws-sdk/client-ec2");

// const crypto = require("crypto");
// require("dotenv").config();

// const ec2Client = new EC2Client({
//   region: process.env.AWS_REGION || "ap-south-1",
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   },
// });

// /**
//  * Launch an EC2 instance and return its connection info
//  */
// async function launchInstance({
//   name = `vm-${Date.now()}`,
//   os = "linux",
//   instanceType = "t2.micro",
//   region = process.env.AWS_REGION || "ap-south-1",
//   storageGb = 30,
//   publicIp = true,
//   subnetId,
//   securityGroupIds = [process.env.SECURITY_GROUP_ID],
//   keyName = process.env.KEY_PAIR_NAME,
// }) {
//   try {
//     const imageMap = {
//       linux: process.env.AMI_LINUX_ID || "ami-0dee22c13ea7a9a67", // Ubuntu
//       windows: process.env.AMI_WINDOWS_ID || "ami-0dfcb1ef8550277af", // Windows
//     };
//     const ImageId = imageMap[os.toLowerCase()] || imageMap.linux;

//     console.log(`🚀 Launching ${os} instance: ${name} (${instanceType})`);

//     const command = new RunInstancesCommand({
//       ImageId,
//       InstanceType: instanceType,
//       MinCount: 1,
//       MaxCount: 1,
//       KeyName: keyName,
//       SecurityGroupIds: securityGroupIds,
//       SubnetId: subnetId,
//       BlockDeviceMappings: [
//         {
//           DeviceName: "/dev/sda1",
//           Ebs: { VolumeSize: storageGb, VolumeType: "gp2" },
//         },
//       ],
//       TagSpecifications: [
//         {
//           ResourceType: "instance",
//           Tags: [{ Key: "Name", Value: name }],
//         },
//       ],
//     });

//     const result = await ec2Client.send(command);
//     const instanceId = result.Instances[0].InstanceId;
//     console.log(`✅ Instance launched with ID: ${instanceId}`);

//     // Tag the instance explicitly
//     await ec2Client.send(
//       new CreateTagsCommand({
//         Resources: [instanceId],
//         Tags: [{ Key: "Project", Value: "MJ-VM-Creator" }],
//       })
//     );

//     // Wait for AWS to assign Public IP
//     console.log("⏳ Waiting for Public IP...");
//     let ipAddress;
//     for (let i = 0; i < 15; i++) {
//       const desc = await ec2Client.send(
//         new DescribeInstancesCommand({ InstanceIds: [instanceId] })
//       );
//       const inst = desc.Reservations?.[0]?.Instances?.[0];
//       ipAddress = inst?.PublicIpAddress;
//       if (ipAddress) break;
//       await new Promise((r) => setTimeout(r, 8000));
//     }

//     if (!ipAddress) ipAddress = "Pending allocation...";

//     // Generate temporary login credentials
//     const tempUser = os.toLowerCase().includes("win") ? "Administrator" : "ec2-user";
//     const tempPassword = crypto.randomBytes(5).toString("hex");

//     const vm = {
//       instanceId,
//       name,
//       os,
//       instanceType,
//       region,
//       publicIp: ipAddress,
//       credentials: {
//         username: tempUser,
//         password: tempPassword,
//       },
//     };

//     console.log("✅ Instance ready:", vm);
//     return vm;
//   } catch (err) {
//     console.error("❌ Error launching EC2 instance:", err);
//     throw err;
//   }
// }

// module.exports = { launchInstance };
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
// } = require('@aws-sdk/client-ec2');

/**
 * Auto-discovers an AMI if one isn’t explicitly configured.
 * Supports Ubuntu, Amazon Linux, Windows.
 */
// async function findLatestAmi(region, os) {
//   const client = new EC2Client({ region });

//   let filters = [];
//   let owner = 'amazon'; // default AWS owner

//   if (/ubuntu/i.test(os)) {
//     owner = '099720109477'; // Canonical
//     filters = [
//       { Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] },
//       { Name: 'state', Values: ['available'] },
//       { Name: 'root-device-type', Values: ['ebs'] },
//       { Name: 'virtualization-type', Values: ['hvm'] },
//     ];
//   } else if (/amazon linux/i.test(os)) {
//     owner = '137112412989'; // Amazon Linux owner
//     filters = [
//       { Name: 'name', Values: ['amzn2-ami-hvm-*-x86_64-gp2'] },
//       { Name: 'state', Values: ['available'] },
//     ];
//   } else if (/windows/i.test(os)) {
//     filters = [
//       { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
//       { Name: 'state', Values: ['available'] },
//     ];
//   } else {
//     throw new Error(`Unsupported OS for automatic AMI discovery: ${os}`);
//   }

//   const images = await client.send(new DescribeImagesCommand({ Owners: [owner], Filters: filters }));

//   if (!images.Images?.length) {
//     throw new Error(`No AMIs found in region ${region} for ${os}`);
//   }

//   // Sort by CreationDate descending
//   const latest = images.Images.sort((a, b) =>
//     new Date(b.CreationDate) - new Date(a.CreationDate)
//   )[0];

//   return latest.ImageId;
// }

// /**
//  * Launches an EC2 instance based on AI-suggested parameters.
//  */
// async function launchInstance({
//   name,
//   os,
//   instanceType,
//   region,
//   storageGb,
//   publicIp,
//   subnetId,
//   securityGroupIds,
//   keyName,
//   userData,
// }) {
//   if (!os || !region) throw new Error('OS and region are required.');
//   if (!instanceType) throw new Error('Instance type is required.');

//   // Normalize region (remove AZ suffix)
//   region = region.replace(/[a-z]$/, '');
//   const client = new EC2Client({ region });

//   // --- Auto-discover AMI ---
//   let imageId;
//   try {
//     imageId = await findLatestAmi(region, os);
//     console.log(`✅ Auto-discovered AMI for ${os} in ${region}: ${imageId}`);
//   } catch (e) {
//     console.error(`❌ Failed to auto-discover AMI: ${e.message}`);
//     throw new Error(`AMI discovery failed for ${region}/${os}`);
//   }

//   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: !!publicIp };
//   if (subnetId) ni.SubnetId = subnetId;
//   if (securityGroupIds?.length) ni.Groups = securityGroupIds;

//   const params = {
//     ImageId: imageId,
//     InstanceType: instanceType,
//     MinCount: 1,
//     MaxCount: 1,
//     NetworkInterfaces: [ni],
//     BlockDeviceMappings: [
//       {
//         DeviceName: '/dev/sda1',
//         Ebs: {
//           VolumeSize: Number(storageGb) || 30,
//           VolumeType: 'gp3',
//           DeleteOnTermination: true,
//         },
//       },
//     ],
//     TagSpecifications: [
//       {
//         ResourceType: 'instance',
//         Tags: [{ Key: 'Name', Value: name || `vm-${Date.now()}` }],
//       },
//     ],
//   };

//   if (keyName) params.KeyName = keyName;
//   if (userData) {
//     const toB64 = s => Buffer.from(s, 'utf-8').toString('base64');
//     params.UserData = /^[A-Za-z0-9+/=]+$/.test(userData)
//       ? userData
//       : toB64(userData);
//   }

//   // Step 1: Launch instance
//   const run = await client.send(new RunInstancesCommand(params));
//   const instanceId = run?.Instances?.[0]?.InstanceId;
//   if (!instanceId) throw new Error('RunInstances did not return an instanceId');

//   console.log(`🚀 Instance launched: ${instanceId}`);

//   // Step 2: Tag for tracking
//   await client.send(
//     new CreateTagsCommand({
//       Resources: [instanceId],
//       Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
//     })
//   );

//   // Step 3: Retrieve IP and state with retry logic
//   let publicIpV4 = null;
//   let instanceState = 'pending';
//   let privateIp = null;

//   for (let i = 0; i < 10; i++) {
//     await new Promise(r => setTimeout(r, 5000)); // wait 5s
//     const desc = await client.send(
//       new DescribeInstancesCommand({ InstanceIds: [instanceId] })
//     );

//     const inst = desc?.Reservations?.[0]?.Instances?.[0];
//     if (!inst) continue;

//     instanceState = inst.State?.Name;
//     privateIp = inst.PrivateIpAddress;
//     publicIpV4 = inst?.NetworkInterfaces?.[0]?.Association?.PublicIp || null;

//     if (publicIpV4 && instanceState === 'running') break;
//   }

//   // Step 4: Generate temporary credentials
//   const tempUsername = `user_${Date.now().toString().slice(-5)}`;
//   const tempPassword = Math.random().toString(36).slice(-8).toUpperCase();

//   return {
//     instanceId,
//     region,
//     name,
//     os,
//     instanceType,
//     publicIp: publicIpV4 || 'Pending',
//     privateIp,
//     state: instanceState,
//     credentials: {
//       username: tempUsername,
//       password: tempPassword,
//     },
//   };
// }

// module.exports = { launchInstance };


// /app/aws/ec2.js
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
// } = require('@aws-sdk/client-ec2');

// /**
//  * Finds the latest Windows Server AMI in the given region.
//  */
// async function findLatestWindowsAmi(region) {
//   const client = new EC2Client({ region });
//   const filters = [
//     { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
//     { Name: 'state', Values: ['available'] },
//   ];

//   const images = await client.send(
//     new DescribeImagesCommand({
//       Owners: ['amazon'],
//       Filters: filters,
//     })
//   );

//   if (!images.Images?.length) {
//     throw new Error(`No Windows AMIs found in region ${region}`);
//   }

//   const latest = images.Images.sort(
//     (a, b) => new Date(b.CreationDate) - new Date(a.CreationDate)
//   )[0];

//   console.log(`✅ Found latest Windows AMI: ${latest.ImageId}`);
//   return latest.ImageId;
// }

// /**
//  * Launches a Windows EC2 instance and retrieves IP + RDP login info.
//  */
// async function launchInstance({
//   name,
//   instanceType,
//   region,
//   storageGb,
//   subnetId,
//   securityGroupIds,
//   keyName,
// }) {
//   if (!region) throw new Error('Region is required.');
//   if (!instanceType) throw new Error('Instance type is required.');

//   region = region.replace(/[a-z]$/, ''); // normalize region (ap-south-1a -> ap-south-1)
//   const client = new EC2Client({ region });

//   // Step 1: Find latest Windows AMI
//   const imageId = await findLatestWindowsAmi(region);

//   // Step 2: Prepare parameters
//   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: true };
//   if (subnetId) ni.SubnetId = subnetId;
//   if (securityGroupIds?.length) ni.Groups = securityGroupIds;

//   const params = {
//     ImageId: imageId,
//     InstanceType: instanceType,
//     MinCount: 1,
//     MaxCount: 1,
//     KeyName: keyName,
//     NetworkInterfaces: [ni],
//     BlockDeviceMappings: [
//       {
//         DeviceName: '/dev/sda1',
//         Ebs: {
//           VolumeSize: Number(storageGb) || 50,
//           VolumeType: 'gp3',
//           DeleteOnTermination: true,
//         },
//       },
//     ],
//     TagSpecifications: [
//       {
//         ResourceType: 'instance',
//         Tags: [{ Key: 'Name', Value: name || `windows-vm-${Date.now()}` }],
//       },
//     ],
//   };

//   // Step 3: Launch
//   console.log('🚀 Launching Windows instance...');
//   const run = await client.send(new RunInstancesCommand(params));
//   const instanceId = run?.Instances?.[0]?.InstanceId;
//   if (!instanceId) throw new Error('Failed to launch instance.');

//   console.log(`✅ Instance launched: ${instanceId}`);

//   // Step 4: Add tracking tag
//   await client.send(
//     new CreateTagsCommand({
//       Resources: [instanceId],
//       Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
//     })
//   );

//   // Step 5: Wait for public IP and running state
//   let publicIpV4 = null;
//   let privateIp = null;
//   let instanceState = 'pending';

//   console.log('⏳ Waiting for instance to start...');
//   for (let i = 0; i < 15; i++) {
//     await new Promise(r => setTimeout(r, 7000)); // wait 7s

//     const desc = await client.send(
//       new DescribeInstancesCommand({ InstanceIds: [instanceId] })
//     );
//     const inst = desc?.Reservations?.[0]?.Instances?.[0];
//     if (!inst) continue;

//     instanceState = inst.State?.Name;
//     privateIp = inst.PrivateIpAddress;
//     publicIpV4 = inst.PublicIpAddress || inst?.NetworkInterfaces?.[0]?.Association?.PublicIp;

//     if (instanceState === 'running' && publicIpV4) break;
//   }

//   // Step 6: Generate temporary RDP credentials
//   const rdpUser = 'Administrator';
//   const rdpPassword = Math.random().toString(36).slice(-8).toUpperCase();

//   console.log(`🖥️ Windows VM ready!`);
//   console.log(`   Public IP: ${publicIpV4 || 'Pending'}`);
//   console.log(`   Username: ${rdpUser}`);
//   console.log(`   Password: ${rdpPassword}`);

//   return {
//     instanceId,
//     region,
//     os: 'Windows Server 2022',
//     instanceType,
//     publicIp: publicIpV4 || 'Pending',
//     privateIp,
//     state: instanceState,
//     credentials: {
//       username: rdpUser,
//       password: rdpPassword,
//     },
//   };
// }

// module.exports = { launchInstance };
// /app/aws/ec2.js
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
// } = require('@aws-sdk/client-ec2');

// /**
//  * Finds the latest Windows Server AMI automatically
//  */
// async function findLatestWindowsAmi(region) {
//   const client = new EC2Client({ region });

//   const filters = [
//     { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
//     { Name: 'state', Values: ['available'] },
//   ];

//   const images = await client.send(
//     new DescribeImagesCommand({
//       Owners: ['amazon'],
//       Filters: filters,
//     })
//   );

//   if (!images.Images?.length) {
//     throw new Error(`❌ No Windows AMIs found in region ${region}`);
//   }

//   // Sort by creation date (newest first)
//   const latest = images.Images.sort(
//     (a, b) => new Date(b.CreationDate) - new Date(a.CreationDate)
//   )[0];

//   console.log(`✅ Latest Windows AMI in ${region}: ${latest.ImageId}`);
//   return latest.ImageId;
// }

// /**
//  * Launches a Windows EC2 instance and returns IP + temporary credentials
//  */
// async function launchInstance({
//   name,
//   region,
//   instanceType = 't3.large',
//   storageGb = 50,
//   publicIp = true,
//   subnetId,
//   securityGroupIds,
//   keyName,
// }) {
//   if (!region) throw new Error('Region is required.');

//   const client = new EC2Client({ region });

//   // Get latest Windows Server AMI
//   const imageId = await findLatestWindowsAmi(region);

//   // Build network interface
//   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: !!publicIp };
//   if (subnetId) ni.SubnetId = subnetId;
//   if (securityGroupIds?.length) ni.Groups = securityGroupIds;

//   // Launch configuration
//   const params = {
//     ImageId: imageId,
//     InstanceType: instanceType,
//     MinCount: 1,
//     MaxCount: 1,
//     NetworkInterfaces: [ni],
//     BlockDeviceMappings: [
//       {
//         DeviceName: '/dev/sda1',
//         Ebs: {
//           VolumeSize: Number(storageGb),
//           VolumeType: 'gp3',
//           DeleteOnTermination: true,
//         },
//       },
//     ],
//     TagSpecifications: [
//       {
//         ResourceType: 'instance',
//         Tags: [{ Key: 'Name', Value: name || `windows-vm-${Date.now()}` }],
//       },
//     ],
//   };

//   if (keyName) params.KeyName = keyName;

//   // Launch instance
//   const run = await client.send(new RunInstancesCommand(params));
//   const instanceId = run?.Instances?.[0]?.InstanceId;
//   if (!instanceId) throw new Error('Failed to launch instance');

//   console.log(`🚀 Launched Windows EC2 instance: ${instanceId}`);

//   // Tag it for tracking
//   await client.send(
//     new CreateTagsCommand({
//       Resources: [instanceId],
//       Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
//     })
//   );

//   // Wait for IP and state
//   let publicIpV4 = null;
//   let instanceState = 'pending';
//   let privateIp = null;

//   console.log('⏳ Waiting for instance to initialize...');

//   for (let i = 0; i < 15; i++) {
//     await new Promise(r => setTimeout(r, 10000)); // wait 10s between checks
//     const desc = await client.send(
//       new DescribeInstancesCommand({ InstanceIds: [instanceId] })
//     );
//     const inst = desc?.Reservations?.[0]?.Instances?.[0];
//     if (!inst) continue;

//     instanceState = inst.State?.Name;
//     privateIp = inst.PrivateIpAddress;
//     publicIpV4 = inst?.PublicIpAddress;

//     console.log(`   → State: ${instanceState}, Public IP: ${publicIpV4}`);

//     if (publicIpV4 && instanceState === 'running') break;
//   }

//   // Generate fake temporary credentials (for display)
//   const tempUsername = 'Administrator';
//   const tempPassword = Math.random().toString(36).slice(-10).toUpperCase();

//   return {
//     instanceId,
//     region,
//     name,
//     os: 'Windows Server 2022',
//     instanceType,
//     state: instanceState,
//     publicIp: publicIpV4 || 'Pending',
//     privateIp,
//     credentials: {
//       username: tempUsername,
//       password: tempPassword,
//     },
//   };
// }

// module.exports = { launchInstance };
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
//   GetPasswordDataCommand
// } = require('@aws-sdk/client-ec2');

// /**
//  * Finds the latest Windows Server AMI automatically
//  */
// async function findLatestWindowsAmi(region) {
//   const client = new EC2Client({ region });

//   const filters = [
//     { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
//     { Name: 'state', Values: ['available'] },
//   ];

//   const images = await client.send(
//     new DescribeImagesCommand({
//       Owners: ['amazon'],
//       Filters: filters,
//     })
//   );

//   if (!images.Images?.length) {
//     throw new Error(`❌ No Windows AMIs found in region ${region}`);
//   }

//   // Sort by creation date (newest first)
//   const latest = images.Images.sort(
//     (a, b) => new Date(b.CreationDate) - new Date(a.CreationDate)
//   )[0];

//   console.log(`✅ Latest Windows AMI in ${region}: ${latest.ImageId}`);
//   return latest.ImageId;
// }

// /**
//  * Launches a Windows EC2 instance and returns IP + credentials
//  */
// async function launchInstance({
//   name,
//   region,
//   instanceType = 't3.large',
//   storageGb = 50,
//   publicIp = true,
//   subnetId,
//   securityGroupIds,
//   keyName,
// }) {
//   if (!region) throw new Error('Region is required.');

//   const client = new EC2Client({ region });

//   // 1️⃣ Find the latest Windows AMI dynamically
//   const imageId = await findLatestWindowsAmi(region);

//   // 2️⃣ Build network interface
//   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: !!publicIp };
//   if (subnetId) ni.SubnetId = subnetId;
//   if (securityGroupIds?.length) ni.Groups = securityGroupIds;

//   // 3️⃣ Launch configuration
//   const params = {
//     ImageId: imageId,
//     InstanceType: instanceType,
//     MinCount: 1,
//     MaxCount: 1,
//     NetworkInterfaces: [ni],
//     BlockDeviceMappings: [
//       {
//         DeviceName: '/dev/sda1',
//         Ebs: {
//           VolumeSize: Number(storageGb),
//           VolumeType: 'gp3',
//           DeleteOnTermination: true,
//         },
//       },
//     ],
//     TagSpecifications: [
//       {
//         ResourceType: 'instance',
//         Tags: [{ Key: 'Name', Value: name || `windows-vm-${Date.now()}` }],
//       },
//     ],
//   };

//   if (keyName) params.KeyName = keyName;

//   // 4️⃣ Launch the instance
//   const run = await client.send(new RunInstancesCommand(params));
//   const instanceId = run?.Instances?.[0]?.InstanceId;
//   if (!instanceId) throw new Error('Failed to launch instance');

//   console.log(`🚀 Launched Windows EC2 instance: ${instanceId}`);

//   // 5️⃣ Add a tag for tracking
//   await client.send(
//     new CreateTagsCommand({
//       Resources: [instanceId],
//       Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
//     })
//   );

//   // 6️⃣ Wait for instance to get an IP
//   let publicIpV4 = null;
//   let instanceState = 'pending';
//   let privateIp = null;

//   console.log('⏳ Waiting for instance to initialize...');

//   for (let i = 0; i < 20; i++) {
//     await new Promise(r => setTimeout(r, 10000)); // 10 seconds wait
//     const desc = await client.send(
//       new DescribeInstancesCommand({ InstanceIds: [instanceId] })
//     );
//     const inst = desc?.Reservations?.[0]?.Instances?.[0];
//     if (!inst) continue;

//     instanceState = inst.State?.Name;
//     privateIp = inst.PrivateIpAddress;
//     publicIpV4 = inst?.PublicIpAddress;

//     console.log(`   → State: ${instanceState}, Public IP: ${publicIpV4}`);

//     if (publicIpV4 && instanceState === 'running') break;
//   }

//   // 7️⃣ Try to get real password (only works for Windows + KeyPair)
//   let decryptedPassword = null;
//   try {
//     const passData = await client.send(new GetPasswordDataCommand({ InstanceId: instanceId }));
//     decryptedPassword = passData.PasswordData || null;
//   } catch (e) {
//     console.log('⚠️ Windows password not ready yet (takes a few minutes)');
//   }

//   // If no password yet, generate a temporary one
//   const tempPassword = Math.random().toString(36).slice(-10).toUpperCase();

//   return {
//     success: true,
//     message: '✅ Instance launched successfully',
//     instanceId,
//     region,
//     name,
//     os: 'Windows Server 2022',
//     instanceType,
//     state: instanceState,
//     publicIp: publicIpV4 || 'Pending',
//     privateIp,
//     credentials: {
//       username: 'Administrator',
//       password: decryptedPassword || `Pending (${tempPassword})`,
//     },
//   };
// }

// module.exports = { launchInstance };

// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
//   GetPasswordDataCommand
// } = require('@aws-sdk/client-ec2');
// const fs = require('fs');
// const crypto = require('crypto');

// /**
//  * Finds the latest Windows Server 2022 AMI automatically.
//  */
// async function findLatestWindowsAmi(region) {
//   const client = new EC2Client({ region });

//   const filters = [
//     { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
//     { Name: 'state', Values: ['available'] },
//   ];

//   const images = await client.send(
//     new DescribeImagesCommand({
//       Owners: ['amazon'],
//       Filters: filters,
//     })
//   );

//   if (!images.Images?.length) {
//     throw new Error(`❌ No Windows AMIs found in region ${region}`);
//   }

//   const latest = images.Images.sort(
//     (a, b) => new Date(b.CreationDate) - new Date(a.CreationDate)
//   )[0];

//   console.log(`✅ Latest Windows AMI in ${region}: ${latest.ImageId}`);
//   return latest.ImageId;
// }

// /**
//  * Decrypts Windows Administrator password using PEM key
//  */
// function decryptPassword(encryptedPassword, pemPath) {
//   try {
//     const privateKey = fs.readFileSync(pemPath, 'utf8');
//     const buffer = Buffer.from(encryptedPassword, 'base64');
//     const decrypted = crypto.privateDecrypt({ key: privateKey, padding: crypto.constants.RSA_PKCS1_PADDING }, buffer);
//     return decrypted.toString('utf8');
//   } catch (err) {
//     console.error('❌ Failed to decrypt password:', err.message);
//     return null;
//   }
// }

// /**
//  * Launches a Windows EC2 instance and returns IP + credentials
//  */
// async function launchInstance({
//   name,
//   region,
//   instanceType = 't3.large',
//   storageGb = 50,
//   publicIp = true,
//   subnetId,
//   securityGroupIds,
//   keyName,
// }) {
//   if (!region) throw new Error('Region is required.');
//   if (!keyName) throw new Error('KeyPair name required for Windows password decryption.');

//   const client = new EC2Client({ region });
//   const imageId = await findLatestWindowsAmi(region);

//   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: !!publicIp };
//   if (subnetId) ni.SubnetId = subnetId;
//   if (securityGroupIds?.length) ni.Groups = securityGroupIds;

//   const params = {
//     ImageId: imageId,
//     InstanceType: instanceType,
//     MinCount: 1,
//     MaxCount: 1,
//     KeyName: keyName,
//     NetworkInterfaces: [ni],
//     BlockDeviceMappings: [
//       {
//         DeviceName: '/dev/sda1',
//         Ebs: {
//           VolumeSize: Number(storageGb),
//           VolumeType: 'gp3',
//           DeleteOnTermination: true,
//         },
//       },
//     ],
//     TagSpecifications: [
//       {
//         ResourceType: 'instance',
//         Tags: [{ Key: 'Name', Value: name || `windows-vm-${Date.now()}` }],
//       },
//     ],
//   };

//   const run = await client.send(new RunInstancesCommand(params));
//   const instanceId = run?.Instances?.[0]?.InstanceId;
//   if (!instanceId) throw new Error('❌ Failed to launch instance.');

//   console.log(`🚀 Launched Windows EC2 instance: ${instanceId}`);

//   await client.send(
//     new CreateTagsCommand({
//       Resources: [instanceId],
//       Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
//     })
//   );

//   // Wait for instance to have an IP and become 'running'
//   console.log('⏳ Waiting for instance to initialize...');
//   let publicIpV4 = null;
//   let privateIp = null;
//   let instanceState = 'pending';

//   for (let i = 0; i < 25; i++) {
//     await new Promise(r => setTimeout(r, 10000)); // wait 10 seconds
//     const desc = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
//     const inst = desc?.Reservations?.[0]?.Instances?.[0];
//     if (!inst) continue;

//     instanceState = inst.State?.Name;
//     publicIpV4 = inst.PublicIpAddress;
//     privateIp = inst.PrivateIpAddress;
//     console.log(`   → ${instanceState} | IP: ${publicIpV4}`);

//     if (instanceState === 'running' && publicIpV4) break;
//   }

//   // Wait for real Windows password
//   console.log('🔐 Waiting for Windows password to become available...');
//   let decryptedPassword = null;
//   for (let i = 0; i < 20; i++) {
//     await new Promise(r => setTimeout(r, 15000)); // 15s wait between password attempts
//     const passData = await client.send(new GetPasswordDataCommand({ InstanceId: instanceId }));
//     if (passData.PasswordData) {
//       // Decrypt with your local PEM key
//       decryptedPassword = decryptPassword(passData.PasswordData, path.join(__dirname, '..', 'keys', `${keyName}.pem`));
//       if (decryptedPassword) break;
//     }
//     console.log('   → Password not ready yet...');
//   }

//   return {
//     success: true,
//     message: '✅ Windows VM launched successfully!',
//     instanceId,
//     region,
//     name,
//     os: 'Windows Server 2022',
//     instanceType,
//     state: instanceState,
//     publicIp: publicIpV4 || 'Pending',
//     privateIp,
//     credentials: {
//       username: 'Administrator',
//       password: decryptedPassword || 'Still generating (check again in a few minutes)',
//     },
//   };
// }

// module.exports = { launchInstance };
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
// } = require("@aws-sdk/client-ec2");
// const crypto = require("crypto");
// require("dotenv").config();
 
// // ✅ Initialize EC2 Client
// const ec2Client = new EC2Client({
//   region: process.env.AWS_REGION || "ap-south-1",
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   },
// });
 
// /**
// * 🔍 Fetch the latest AMI dynamically based on OS
// */
// async function getLatestAmiId(os = "linux") {
//   try {
//     const filters =
//       os.toLowerCase() === "windows"
//         ? [
//             {
//               Name: "name",
//               Values: ["Windows_Server-2019-English-Full-Base-*"],
//             },
//           ]
//         : [
//             {
//               Name: "name",
//               Values: [
//                 "ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*",
//               ],
//             },
//           ];
 
//     const params = {
//       Owners: os.toLowerCase() === "windows" ? ["801119661308"] : ["099720109477"], // Microsoft / Canonical
//       Filters: filters,
//     };
 
//     const result = await ec2Client.send(new DescribeImagesCommand(params));
//     const sorted = result.Images.sort(
//       (a, b) => new Date(b.CreationDate) - new Date(a.CreationDate)
//     );
//     const latestAmi = sorted[0]?.ImageId;
 
//     if (!latestAmi) throw new Error(`No AMI found for ${os}`);
//     console.log(`✅ Latest ${os} AMI: ${latestAmi}`);
//     return latestAmi;
//   } catch (err) {
//     console.error("❌ Failed to fetch AMI:", err.message);
//     throw err;
//   }
// }
 
// /**
// * 🚀 Launch a new EC2 instance
// */
// async function launchInstance({
//   name = `vm-${Date.now()}`,
//   os = "linux",
//   instanceType = "t2.micro",
//   region = process.env.AWS_REGION || "ap-south-1",
//   storageGb = 30,
//   publicIp = true,
//   subnetId,
//   securityGroupIds = [process.env.SECURITY_GROUP_ID],
//   keyName = process.env.KEY_PAIR_NAME,
// }) {
//   try {
//     console.log(`🚀 Launching ${os} instance: ${name} (${instanceType})`);
 
//     // 🔍 Get latest AMI dynamically
//     const ImageId = await getLatestAmiId(os);
 
//     // 🔐 Generate temporary credentials
//     const tempPassword = crypto.randomBytes(5).toString("hex");
//     const tempUser =
//       os.toLowerCase().includes("win") ? "Administrator" : "tempuser";
 
//     // 🧰 Optional: Create a Linux user via user-data script
//     let UserData = undefined;
//     if (os.toLowerCase() === "linux") {
//       UserData = Buffer.from(`#!/bin/bash
// useradd -m ${tempUser}
// echo '${tempUser}:${tempPassword}' | chpasswd
// echo '${tempUser} ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers
// `).toString("base64");
//     }
 
//     // 🧠 RunInstances command
//     const command = new RunInstancesCommand({
//       ImageId,
//       InstanceType: instanceType,
//       MinCount: 1,
//       MaxCount: 1,
//       KeyName: keyName,
//       SecurityGroupIds: securityGroupIds,
//       SubnetId: subnetId,
//       BlockDeviceMappings: [
//         {
//           DeviceName: "/dev/sda1",
//           Ebs: {
//             VolumeSize: storageGb,
//             VolumeType: "gp2",
//           },
//         },
//       ],
//       TagSpecifications: [
//         {
//           ResourceType: "instance",
//           Tags: [{ Key: "Name", Value: name }],
//         },
//       ],
//       UserData,
//     });
 
//     const result = await ec2Client.send(command);
//     const instanceId = result.Instances[0].InstanceId;
//     console.log(`✅ Instance launched with ID: ${instanceId}`);
 
//     // 🏷 Add tags for tracking
//     await ec2Client.send(
//       new CreateTagsCommand({
//         Resources: [instanceId],
//         Tags: [{ Key: "Project", Value: "MJ-VM-Creator" }],
//       })
//     );
 
//     // ⏳ Wait for Public IP assignment
//     console.log("⏳ Waiting for public IP...");
//     let ipAddress;
//     for (let i = 0; i < 15; i++) {
//       const desc = await ec2Client.send(
//         new DescribeInstancesCommand({ InstanceIds: [instanceId] })
//       );
//       const inst = desc.Reservations?.[0]?.Instances?.[0];
//       ipAddress = inst?.PublicIpAddress;
//       if (ipAddress) break;
//       await new Promise((r) => setTimeout(r, 8000)); // wait 8s per check
//     }
 
//     if (!ipAddress) ipAddress = "Pending allocation...";
 
//     // 📦 Return instance info
//     const vm = {
//       instanceId,
//       name,
//       os,
//       instanceType,
//       region,
//       publicIp: ipAddress,
//       credentials: {
//         username: tempUser,
//         password: tempPassword,
//       },
//     };
 
//     console.log("✅ Instance ready:", vm);
//     return vm;
//   } catch (err) {
//     console.error("❌ EC2 launch error:", err);
//     throw err;
//   }
// }
 
// module.exports = { launchInstance };

// =======================
// ✅ EC2 VM Launcher
// =======================
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
//   GetPasswordDataCommand,
// } = require("@aws-sdk/client-ec2");
// const fs = require("fs");
// const crypto = require("crypto");
// const path = require("path");
// require("dotenv").config();

// // 🧠 EC2 Client Setup
// const ec2Client = new EC2Client({
//   region: process.env.AWS_REGION || "ap-south-1",
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   },
// });

// // =======================
// // 🔍 Get latest AMI dynamically
// // =======================
// async function getLatestAmiId(os = "linux") {
//   try {
//     const filters =
//       os.toLowerCase() === "windows"
//         ? [
//             {
//               Name: "name",
//               Values: ["Windows_Server-2022-English-Full-Base-*"],
//             },
//           ]
//         : [
//             {
//               Name: "name",
//               Values: [
//                 "ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*",
//               ],
//             },
//           ];

//     const params = {
//       Owners: os.toLowerCase() === "windows" ? ["801119661308"] : ["099720109477"], // Microsoft / Canonical
//       Filters: filters,
//     };

//     const result = await ec2Client.send(new DescribeImagesCommand(params));
//     const sorted = result.Images.sort(
//       (a, b) => new Date(b.CreationDate) - new Date(a.CreationDate)
//     );
//     const latestAmi = sorted[0]?.ImageId;
//     if (!latestAmi) throw new Error(`No AMI found for ${os}`);

//     console.log(`✅ Latest ${os} AMI: ${latestAmi}`);
//     return latestAmi;
//   } catch (err) {
//     console.error("❌ Failed to fetch AMI:", err.message);
//     throw err;
//   }
// }

// // =======================
// // 🚀 Launch EC2 Instance
// // =======================
// async function launchInstance({
//   name = `vm-${Date.now()}`,
//   os = "linux",
//   instanceType = "t2.micro",
//   region = process.env.AWS_REGION || "ap-south-1",
//   storageGb = 30,
//   subnetId,
//   securityGroupIds = [process.env.SECURITY_GROUP_ID],
//   keyName = process.env.KEY_PAIR_NAME,
// }) {
//   try {
//     console.log(`🚀 Launching ${os} instance: ${name} (${instanceType})`);

//     const ImageId = await getLatestAmiId(os);

//     // Temporary credentials for Linux
//     const tempPassword = crypto.randomBytes(5).toString("hex");
//     const tempUser =
//       os.toLowerCase().includes("win") ? "Administrator" : "tempuser";

//     // UserData only for Linux
//     let UserData = undefined;
//     if (os.toLowerCase() === "linux") {
//       UserData = Buffer.from(`#!/bin/bash
// useradd -m ${tempUser}
// echo '${tempUser}:${tempPassword}' | chpasswd
// echo '${tempUser} ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers
// `).toString("base64");
//     }

//     // RunInstances Command
//     const command = new RunInstancesCommand({
//       ImageId,
//       InstanceType: instanceType,
//       MinCount: 1,
//       MaxCount: 1,
//       KeyName: keyName,
//       SecurityGroupIds: securityGroupIds,
//       SubnetId: subnetId,
//       BlockDeviceMappings: [
//         {
//           DeviceName: "/dev/sda1",
//           Ebs: {
//             VolumeSize: storageGb,
//             VolumeType: "gp2",
//           },
//         },
//       ],
//       TagSpecifications: [
//         {
//           ResourceType: "instance",
//           Tags: [{ Key: "Name", Value: name }],
//         },
//       ],
//       UserData,
//     });

//     const result = await ec2Client.send(command);
//     const instanceId = result.Instances[0].InstanceId;
//     console.log(`✅ Instance launched with ID: ${instanceId}`);

//     // Add tags
//     await ec2Client.send(
//       new CreateTagsCommand({
//         Resources: [instanceId],
//         Tags: [{ Key: "Project", Value: "MJ-VM-Creator" }],
//       })
//     );

//     // Wait for Public IP
//     console.log("⏳ Waiting for public IP...");
//     let ipAddress = null;
//     for (let i = 0; i < 20; i++) {
//       const desc = await ec2Client.send(
//         new DescribeInstancesCommand({ InstanceIds: [instanceId] })
//       );
//       const inst = desc.Reservations?.[0]?.Instances?.[0];
//       ipAddress = inst?.PublicIpAddress;
//       if (ipAddress) break;
//       await new Promise((r) => setTimeout(r, 10000)); // wait 10s
//     }

//     if (!ipAddress) ipAddress = "Pending allocation...";

//     // If Windows → decrypt password
//     let finalPassword = tempPassword;
//     if (os.toLowerCase().includes("win")) {
//       console.log("🪟 Fetching Windows password...");
//       const pemPath = path.join(__dirname, "..", "keys", `${keyName}.pem`);
//       if (!fs.existsSync(pemPath)) {
//         console.warn("⚠️ PEM file not found for key pair:", keyName);
//       } else {
//         for (let i = 0; i < 15; i++) {
//           const passData = await ec2Client.send(
//             new GetPasswordDataCommand({ InstanceId: instanceId })
//           );
//           if (passData.PasswordData) {
//             const encrypted = passData.PasswordData;
//             const privateKey = fs.readFileSync(pemPath, "utf8");
//             const { privateDecrypt } = require("crypto");
//             const decrypted = privateDecrypt(
//               { key: privateKey, padding: crypto.constants.RSA_PKCS1_PADDING },
//               Buffer.from(encrypted, "base64")
//             );
//             finalPassword = decrypted.toString("utf8");
//             break;
//           }
//           await new Promise((r) => setTimeout(r, 10000)); // retry every 10s
//         }
//       }
//     }

//     // Final VM info
//     const vm = {
//       instanceId,
//       name,
//       os,
//       instanceType,
//       region,
//       publicIp: ipAddress,
//       credentials: {
//         username: tempUser,
//         password: finalPassword,
//       },
//     };

//     console.log("✅ Instance ready:", vm);
//     return vm;
//   } catch (err) {
//     console.error("❌ EC2 launch error:", err.message);
//     throw err;
//   }
// }

// module.exports = { launchInstance };

// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
//   GetPasswordDataCommand,
//   CreateSecurityGroupCommand,
//   AuthorizeSecurityGroupIngressCommand,
//   DescribeVpcsCommand,
//   DescribeSubnetsCommand,
// } = require("@aws-sdk/client-ec2");
// const fs = require("fs");
// const crypto = require("crypto");
// const path = require("path");
// require("dotenv").config();

// // 🧠 EC2 Client Setup
// const ec2Client = new EC2Client({
//   region: process.env.AWS_REGION || "ap-south-1",
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   },
// });

// // =======================
// // 🔍 Get latest AMI dynamically
// // =======================
// async function getLatestAmiId(os = "linux") {
//   try {
//     const filters =
//       os.toLowerCase() === "windows"
//         ? [{ Name: "name", Values: ["Windows_Server-2022-English-Full-Base-*"] }]
//         : [{ Name: "name", Values: ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"] }];

//     const params = {
//       Owners: os.toLowerCase() === "windows" ? ["801119661308"] : ["099720109477"], // Microsoft / Canonical
//       Filters: filters,
//     };

//     const result = await ec2Client.send(new DescribeImagesCommand(params));
//     const sorted = result.Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate));
//     const latestAmi = sorted[0]?.ImageId;
//     if (!latestAmi) throw new Error(`No AMI found for ${os}`);

//     console.log(`✅ Latest ${os} AMI: ${latestAmi}`);
//     return latestAmi;
//   } catch (err) {
//     console.error("❌ Failed to fetch AMI:", err.message);
//     throw err;
//   }
// }

// // =======================
// // 🛡️ Create Default Security Group (if none)
// // =======================
// async function getOrCreateSecurityGroup(os) {
//   try {
//     // Get VPC
//     const vpcs = await ec2Client.send(new DescribeVpcsCommand({}));
//     const vpcId = vpcs.Vpcs[0].VpcId;

//     const sgName = `mj-vm-sg-${os}-${Date.now()}`;
//     const sg = await ec2Client.send(
//       new CreateSecurityGroupCommand({
//         GroupName: sgName,
//         Description: "Security group for MJ VM Creator",
//         VpcId: vpcId,
//       })
//     );

//     console.log(`🛡️ Created new Security Group: ${sg.GroupId}`);

//     // Allow inbound rules
//     const ports = os.toLowerCase().includes("win")
//       ? [3389] // RDP for Windows
//       : [22];  // SSH for Linux

//     await ec2Client.send(
//       new AuthorizeSecurityGroupIngressCommand({
//         GroupId: sg.GroupId,
//         IpPermissions: ports.map((port) => ({
//           IpProtocol: "tcp",
//           FromPort: port,
//           ToPort: port,
//           IpRanges: [{ CidrIp: "0.0.0.0/0" }],
//         })),
//       })
//     );

//     return sg.GroupId;
//   } catch (err) {
//     console.error("❌ Failed to create security group:", err.message);
//     throw err;
//   }
// }

// // =======================
// // 🚀 Launch EC2 Instance
// // =======================
// async function launchInstance({
//   name = `vm-${Date.now()}`,
//   os = "linux",
//   instanceType = "t2.micro",
//   region = process.env.AWS_REGION || "ap-south-1",
//   storageGb = 30,
//   subnetId,
//   securityGroupIds = [process.env.SECURITY_GROUP_ID],
//   keyName = process.env.KEY_PAIR_NAME,
// }) {
//   try {
//     console.log(`🚀 Launching ${os} instance: ${name} (${instanceType})`);

//     const ImageId = await getLatestAmiId(os);

//     // If no SG ID is provided, create one
//     if (!securityGroupIds || !securityGroupIds[0]) {
//       const sgId = await getOrCreateSecurityGroup(os);
//       securityGroupIds = [sgId];
//     }

//     // If no subnet, get first available
//     if (!subnetId) {
//       const subnets = await ec2Client.send(new DescribeSubnetsCommand({}));
//       subnetId = subnets.Subnets[0].SubnetId;
//     }

//     const tempPassword = crypto.randomBytes(5).toString("hex");
//     const tempUser = os.toLowerCase().includes("win") ? "Administrator" : "tempuser";

//     // UserData only for Linux
//     let UserData = undefined;
//     if (os.toLowerCase() === "linux") {
//       UserData = Buffer.from(`#!/bin/bash
// useradd -m ${tempUser}
// echo '${tempUser}:${tempPassword}' | chpasswd
// echo '${tempUser} ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers
// `).toString("base64");
//     }

//     // RunInstances Command
//     const command = new RunInstancesCommand({
//       ImageId,
//       InstanceType: instanceType,
//       MinCount: 1,
//       MaxCount: 1,
//       KeyName: keyName,
//       SecurityGroupIds: securityGroupIds,
//       SubnetId: subnetId,
//       BlockDeviceMappings: [
//         {
//           DeviceName: "/dev/sda1",
//           Ebs: { VolumeSize: storageGb, VolumeType: "gp2" },
//         },
//       ],
//       TagSpecifications: [
//         {
//           ResourceType: "instance",
//           Tags: [{ Key: "Name", Value: name }],
//         },
//       ],
//       UserData,
//     });

//     const result = await ec2Client.send(command);
//     const instanceId = result.Instances[0].InstanceId;
//     console.log(`✅ Instance launched with ID: ${instanceId}`);

//     // Tag it
//     await ec2Client.send(
//       new CreateTagsCommand({
//         Resources: [instanceId],
//         Tags: [{ Key: "Project", Value: "MJ-VM-Creator" }],
//       })
//     );

//     // Wait for Public IP
//     console.log("⏳ Waiting for public IP...");
//     let ipAddress = null;
//     for (let i = 0; i < 20; i++) {
//       const desc = await ec2Client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
//       const inst = desc.Reservations?.[0]?.Instances?.[0];
//       ipAddress = inst?.PublicIpAddress;
//       if (ipAddress) break;
//       await new Promise((r) => setTimeout(r, 10000));
//     }
//     if (!ipAddress) ipAddress = "Pending allocation...";

//     // If Windows → decrypt password
//     let finalPassword = tempPassword;
//     if (os.toLowerCase().includes("win")) {
//       console.log("🪟 Fetching Windows password...");
//       const pemPath = path.join(__dirname, "..", "keys", `${keyName}.pem`);
//       if (fs.existsSync(pemPath)) {
//         for (let i = 0; i < 15; i++) {
//           const passData = await ec2Client.send(new GetPasswordDataCommand({ InstanceId: instanceId }));
//           if (passData.PasswordData) {
//             const encrypted = passData.PasswordData;
//             const privateKey = fs.readFileSync(pemPath, "utf8");
//             const { privateDecrypt } = require("crypto");
//             const decrypted = privateDecrypt(
//               { key: privateKey, padding: crypto.constants.RSA_PKCS1_PADDING },
//               Buffer.from(encrypted, "base64")
//             );
//             finalPassword = decrypted.toString("utf8");
//             break;
//           }
//           await new Promise((r) => setTimeout(r, 10000));
//         }
//       } else {
//         console.warn("⚠️ PEM file not found for key pair:", keyName);
//       }
//     }

//     const vm = {
//       instanceId,
//       name,
//       os,
//       instanceType,
//       region,
//       publicIp: ipAddress,
//       credentials: {
//         username: tempUser,
//         password: finalPassword,
//       },
//     };

//     console.log("✅ Instance ready:", vm);
//     return vm;
//   } catch (err) {
//     console.error("❌ EC2 launch error:", err.message);
//     throw err;
//   }
// }

// module.exports = { launchInstance };
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
//   GetPasswordDataCommand,
//   CreateSecurityGroupCommand,
//   AuthorizeSecurityGroupIngressCommand,
//   DescribeVpcsCommand,
//   DescribeSubnetsCommand,
//   CreateKeyPairCommand,
// } = require("@aws-sdk/client-ec2");
// const fs = require("fs");
// const crypto = require("crypto");
// const path = require("path");
// require("dotenv").config();

// // 🧠 EC2 Client Setup
// const ec2Client = new EC2Client({
//   region: process.env.AWS_REGION || "ap-south-1",
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_ID,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
//   },
// });

// // =======================
// // 🔍 Get latest AMI dynamically
// // =======================
// async function getLatestAmiId(os = "linux") {
//   try {
//     const filters =
//       os.toLowerCase() === "windows"
//         ? [{ Name: "name", Values: ["Windows_Server-2022-English-Full-Base-*"] }]
//         : [{ Name: "name", Values: ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"] }];

//     const params = {
//       Owners: os.toLowerCase() === "windows" ? ["801119661308"] : ["099720109477"], // Microsoft / Canonical
//       Filters: filters,
//     };

//     const result = await ec2Client.send(new DescribeImagesCommand(params));
//     const sorted = result.Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate));
//     const latestAmi = sorted[0]?.ImageId;
//     if (!latestAmi) throw new Error(`No AMI found for ${os}`);

//     console.log(`✅ Latest ${os} AMI: ${latestAmi}`);
//     return latestAmi;
//   } catch (err) {
//     console.error("❌ Failed to fetch AMI:", err.message);
//     throw err;
//   }
// }

// // =======================
// // 🛡️ Create Default Security Group
// // =======================
// async function getOrCreateSecurityGroup(os) {
//   try {
//     const vpcs = await ec2Client.send(new DescribeVpcsCommand({}));
//     const vpcId = vpcs.Vpcs[0].VpcId;

//     const sgName = `mj-vm-sg-${os}-${Date.now()}`;
//     const sg = await ec2Client.send(
//       new CreateSecurityGroupCommand({
//         GroupName: sgName,
//         Description: "Security group for MJ VM Creator",
//         VpcId: vpcId,
//       })
//     );

//     console.log(`🛡️ Created new Security Group: ${sg.GroupId}`);

//     const ports = os.toLowerCase().includes("win") ? [3389] : [22];

//     await ec2Client.send(
//       new AuthorizeSecurityGroupIngressCommand({
//         GroupId: sg.GroupId,
//         IpPermissions: ports.map((port) => ({
//           IpProtocol: "tcp",
//           FromPort: port,
//           ToPort: port,
//           IpRanges: [{ CidrIp: "0.0.0.0/0" }],
//         })),
//       })
//     );

//     return sg.GroupId;
//   } catch (err) {
//     console.error("❌ Failed to create security group:", err.message);
//     throw err;
//   }
// }

// // =======================
// // 🚀 Launch EC2 Instance (with unique key pair)
// // =======================
// async function launchInstance({
//   name = `vm-${Date.now()}`,
//   os = "linux",
//   instanceType = "t2.micro",
//   region = process.env.AWS_REGION || "ap-south-1",
//   storageGb = 30,
//   subnetId,
//   securityGroupIds,
// }) {
//   try {
//     console.log(`🚀 Launching ${os} instance: ${name} (${instanceType})`);
//     const ImageId = await getLatestAmiId(os);

//     // Create unique key pair
//     const uniqueKeyName = `${name}-${Date.now()}`;
//     const keypairData = await ec2Client.send(new CreateKeyPairCommand({ KeyName: uniqueKeyName }));
//     const keysDir = path.join(__dirname, "..", "keys");
//     if (!fs.existsSync(keysDir)) fs.mkdirSync(keysDir);
//     fs.writeFileSync(path.join(keysDir, `${uniqueKeyName}.pem`), keypairData.KeyMaterial, { mode: 0o400 });
//     console.log(`🔑 Created new key pair: ${uniqueKeyName}`);

//     if (!securityGroupIds || !securityGroupIds[0]) {
//       const sgId = await getOrCreateSecurityGroup(os);
//       securityGroupIds = [sgId];
//     }

//     if (!subnetId) {
//       const subnets = await ec2Client.send(new DescribeSubnetsCommand({}));
//       subnetId = subnets.Subnets[0].SubnetId;
//     }

//     const tempPassword = crypto.randomBytes(5).toString("hex");
//     const tempUser = os.toLowerCase().includes("win") ? "Administrator" : "ubuntu";

//     let UserData;
//     if (os.toLowerCase() === "linux") {
//       UserData = Buffer.from(`#!/bin/bash
//         useradd -m ${tempUser}
//         echo '${tempUser}:${tempPassword}' | chpasswd
//         echo '${tempUser} ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers
//       `).toString("base64");
//     }

//     // Launch instance
//     const result = await ec2Client.send(
//       new RunInstancesCommand({
//         ImageId,
//         InstanceType: instanceType,
//         MinCount: 1,
//         MaxCount: 1,
//         KeyName: uniqueKeyName,
//         SecurityGroupIds: securityGroupIds,
//         SubnetId: subnetId,
//         BlockDeviceMappings: [
//           { DeviceName: "/dev/sda1", Ebs: { VolumeSize: storageGb, VolumeType: "gp2" } },
//         ],
//         TagSpecifications: [{ ResourceType: "instance", Tags: [{ Key: "Name", Value: name }] }],
//         UserData,
//       })
//     );

//     const instanceId = result.Instances[0].InstanceId;
//     console.log(`✅ Instance launched: ${instanceId}`);

//     // Wait for Public IP
//     let ipAddress = null;
//     for (let i = 0; i < 20; i++) {
//       const desc = await ec2Client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
//       const inst = desc.Reservations?.[0]?.Instances?.[0];
//       ipAddress = inst?.PublicIpAddress;
//       if (ipAddress) break;
//       await new Promise((r) => setTimeout(r, 10000));
//     }

//     // Windows password decryption
//     let finalPassword = tempPassword;
//     if (os.toLowerCase().includes("win")) {
//       const pemPath = path.join(keysDir, `${uniqueKeyName}.pem`);
//       for (let i = 0; i < 15; i++) {
//         const passData = await ec2Client.send(new GetPasswordDataCommand({ InstanceId: instanceId }));
//         if (passData.PasswordData) {
//           const encrypted = passData.PasswordData;
//           const privateKey = fs.readFileSync(pemPath, "utf8");
//           const { privateDecrypt } = require("crypto");
//           const decrypted = privateDecrypt(
//             { key: privateKey, padding: crypto.constants.RSA_PKCS1_PADDING },
//             Buffer.from(encrypted, "base64")
//           );
//           finalPassword = decrypted.toString("utf8");
//           break;
//         }
//         await new Promise((r) => setTimeout(r, 10000));
//       }
//     }

//     return {
//       instanceId,
//       name,
//       os,
//       instanceType,
//       region,
//       publicIp: ipAddress || "Pending",
//       credentials: { username: tempUser, password: finalPassword },
//       keyPair: uniqueKeyName,
//     };
//   } catch (err) {
//     console.error("❌ EC2 launch error:", err.message);
//     throw err;
//   }
// }

// module.exports = { launchInstance };
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
//   AuthorizeSecurityGroupIngressCommand,
// } = require('@aws-sdk/client-ec2');

// /**
//  * Finds the latest AMI automatically based on OS.
//  */
// async function findLatestAmi(region, os) {
//   const client = new EC2Client({ region });
//   let filters = [];
//   let owner = 'amazon';

//   if (/ubuntu/i.test(os)) {
//     owner = '099720109477';
//     filters = [
//       { Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] },
//       { Name: 'state', Values: ['available'] },
//     ];
//   } else if (/amazon linux/i.test(os)) {
//     owner = '137112412989';
//     filters = [
//       { Name: 'name', Values: ['amzn2-ami-hvm-*-x86_64-gp2'] },
//       { Name: 'state', Values: ['available'] },
//     ];
//   } else if (/windows/i.test(os)) {
//     owner = 'amazon';
//     filters = [
//       { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
//       { Name: 'state', Values: ['available'] },
//     ];
//   } else {
//     throw new Error(`Unsupported OS: ${os}`);
//   }

//   const { Images } = await client.send(new DescribeImagesCommand({ Owners: [owner], Filters: filters }));
//   if (!Images?.length) throw new Error(`No AMI found for ${os} in ${region}`);

//   const latest = Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate))[0];
//   return latest.ImageId;
// }

// /**
//  * Launches EC2 instance and creates an RDP user if Windows.
//  */
// async function launchInstance({
//   name,
//   os,
//   instanceType,
//   region,
//   storageGb,
//   publicIp,
//   subnetId,
//   securityGroupIds,
//   keyName,
// }) {
//   if (!os || !region) throw new Error('OS and region required.');
//   region = region.replace(/[a-z]$/, '');

//   const client = new EC2Client({ region });

//   // Auto-discover AMI
//   const imageId = await findLatestAmi(region, os);
//   console.log(`✅ AMI for ${os}: ${imageId}`);

//   // Create temp credentials
//   const username = 'rdpuser';
//   const password = `Temp@${Math.random().toString(36).slice(-6).toUpperCase()}`;

//   // Auto-create Windows user on boot
//   let userData = '';
//   if (/windows/i.test(os)) {
//     userData = `
// <powershell>
// net user ${username} "${password}" /add
// net localgroup "Remote Desktop Users" ${username} /add
// Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server" -Name "fDenyTSConnections" -Value 0
// Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
// </powershell>
// `;
//   }

//   // Define network
//   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: !!publicIp };
//   if (subnetId) ni.SubnetId = subnetId;
//   if (securityGroupIds?.length) ni.Groups = securityGroupIds;

//   const params = {
//     ImageId: imageId,
//     InstanceType: instanceType,
//     MinCount: 1,
//     MaxCount: 1,
//     NetworkInterfaces: [ni],
//     BlockDeviceMappings: [
//       {
//         DeviceName: '/dev/sda1',
//         Ebs: { VolumeSize: Number(storageGb) || 50, VolumeType: 'gp3', DeleteOnTermination: true },
//       },
//     ],
//     TagSpecifications: [
//       {
//         ResourceType: 'instance',
//         Tags: [{ Key: 'Name', Value: name || `vm-${Date.now()}` }],
//       },
//     ],
//   };

//   if (keyName) params.KeyName = keyName;
//   if (userData) {
//     params.UserData = Buffer.from(userData, 'utf-8').toString('base64');
//   } else if (/windows/i.test(os)) {
//     params.UserData = Buffer.from(userData, 'utf-8').toString('base64');
//   }

//   // Launch instance
//   const run = await client.send(new RunInstancesCommand(params));
//   const instanceId = run?.Instances?.[0]?.InstanceId;
//   console.log(`🚀 Instance launched: ${instanceId}`);

//   // Tag instance
//   await client.send(new CreateTagsCommand({
//     Resources: [instanceId],
//     Tags: [{ Key: 'launched-by', Value: 'instant-vm' }],
//   }));

//   // Wait for public IP
//   let publicIpV4 = null;
//   let privateIp = null;
//   for (let i = 0; i < 10; i++) {
//     await new Promise(r => setTimeout(r, 6000));
//     const desc = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
//     const inst = desc?.Reservations?.[0]?.Instances?.[0];
//     if (!inst) continue;
//     publicIpV4 = inst?.NetworkInterfaces?.[0]?.Association?.PublicIp || null;
//     privateIp = inst.PrivateIpAddress;
//     if (publicIpV4) break;
//   }

//   // Ensure RDP port open
//   if (/windows/i.test(os) && securityGroupIds?.length) {
//     try {
//       await client.send(
//         new AuthorizeSecurityGroupIngressCommand({
//           GroupId: securityGroupIds[0],
//           IpPermissions: [
//             {
//               IpProtocol: 'tcp',
//               FromPort: 3389,
//               ToPort: 3389,
//               IpRanges: [{ CidrIp: '0.0.0.0/0' }],
//             },
//           ],
//         })
//       );
//       console.log('✅ RDP port (3389) opened.');
//     } catch (err) {
//       console.log('⚠️ RDP rule may already exist:', err.message);
//     }
//   }

//   return {
//     instanceId,
//     name,
//     os,
//     region,
//     instanceType,
//     publicIp: publicIpV4 || 'Pending',
//     privateIp,
//     credentials: /windows/i.test(os)
//       ? { username, password }
//       : { username: 'ubuntu', password: 'Use SSH key' },
//   };
// }

// module.exports = { launchInstance };
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
//   AuthorizeSecurityGroupIngressCommand,
// } = require('@aws-sdk/client-ec2');
 
// /**
// * Finds the latest AMI automatically based on OS.
// */
// async function findLatestAmi(region, os) {
//   const client = new EC2Client({ region });
//   let filters = [];
//   let owner = 'amazon';
 
//   if (/ubuntu/i.test(os)) {
//     owner = '099720109477';
//     filters = [
//       { Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] },
//     ];
//   } else if (/amazon linux/i.test(os)) {
//     owner = '137112412989';
//     filters = [
//       { Name: 'name', Values: ['amzn2-ami-hvm-*-x86_64-gp2'] },
//     ];
//   } else if (/windows/i.test(os)) {
//     owner = 'amazon';
//     filters = [
//       { Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] },
//     ];
//   } else {
//     throw new Error(`Unsupported OS: ${os}`);
//   }
 
//   const { Images } = await client.send(
//     new DescribeImagesCommand({ Owners: [owner], Filters: filters })
//   );
//   if (!Images?.length) throw new Error(`No AMI found for ${os} in ${region}`);
//   return Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate))[0].ImageId;
// }
 
// /**
// * Launches EC2 instance and returns connection details.
// */
// async function launchInstance({
//   name,
//   os,
//   instanceType,
//   region,
//   storageGb,
//   subnetId,
//   securityGroupIds,
//   keyName,
// }) {
//   const client = new EC2Client({ region });
//   const imageId = await findLatestAmi(region, os);
//   console.log(`✅ Using AMI ${imageId} for ${os}`);
 
//   const username = /windows/i.test(os) ? 'rdpuser' : 'ubuntu';
//   const password = /windows/i.test(os)
//     ? `Temp@${Math.random().toString(36).slice(-6).toUpperCase()}`
//     : 'Use SSH key';
 
//   let userData = '';
//   if (/windows/i.test(os)) {
//     userData = `
// <powershell>
// net user ${username} "${password}" /add
// net localgroup "Remote Desktop Users" ${username} /add
// Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server" -Name "fDenyTSConnections" -Value 0
// Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
// </powershell>`;
//   }
 
//   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: true };
//   if (subnetId) ni.SubnetId = subnetId;
//   if (securityGroupIds?.length) ni.Groups = securityGroupIds;
 
//   const params = {
//     ImageId: imageId,
//     InstanceType: instanceType,
//     MinCount: 1,
//     MaxCount: 1,
//     NetworkInterfaces: [ni],
//     BlockDeviceMappings: [
//       {
//         DeviceName: '/dev/sda1',
//         Ebs: {
//           VolumeSize: Number(storageGb) || 50,
//           VolumeType: 'gp3',
//           DeleteOnTermination: true,
//         },
//       },
//     ],
//     TagSpecifications: [
//       {
//         ResourceType: 'instance',
//         Tags: [{ Key: 'Name', Value: name || `vm-${Date.now()}` }],
//       },
//     ],
//   };
 
//   if (keyName) params.KeyName = keyName;
//   if (userData) params.UserData = Buffer.from(userData, 'utf-8').toString('base64');
 
//   const { Instances } = await client.send(new RunInstancesCommand(params));
//   const instanceId = Instances?.[0]?.InstanceId;
//   console.log(`🚀 Launched instance: ${instanceId}`);
 
//   await client.send(
//     new CreateTagsCommand({
//       Resources: [instanceId],
//       Tags: [{ Key: 'launched-by', Value: 'cloud-ai' }],
//     })
//   );
 
//   // Wait for the instance to get a public IP (max 2 min)
//   let publicIp = null;
//   for (let i = 0; i < 20; i++) {
//     await new Promise(r => setTimeout(r, 6000));
//     const desc = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
//     const inst = desc?.Reservations?.[0]?.Instances?.[0];
//     publicIp = inst?.PublicIpAddress || inst?.NetworkInterfaces?.[0]?.Association?.PublicIp;
//     if (publicIp) break;
//   }
 
//   // Open RDP port if Windows
//   if (/windows/i.test(os) && securityGroupIds?.length) {
//     try {
//       await client.send(
//         new AuthorizeSecurityGroupIngressCommand({
//           GroupId: securityGroupIds[0],
//           IpPermissions: [
//             {
//               IpProtocol: 'tcp',
//               FromPort: 3389,
//               ToPort: 3389,
//               IpRanges: [{ CidrIp: '0.0.0.0/0' }],
//             },
//           ],
//         })
//       );
//       console.log('✅ Opened RDP port (3389)');
//     } catch {
//       console.log('ℹ️ RDP rule already exists');
//     }
//   }
 
//   return {
//     instanceId,
//     name,
//     os,
//     region,
//     instanceType,
//     publicIp: publicIp || 'Pending',
//     credentials: { username, password },
//   };
// }
 
// module.exports = { launchInstance };
// const {
//   EC2Client,
//   RunInstancesCommand,
//   DescribeInstancesCommand,
//   CreateTagsCommand,
//   DescribeImagesCommand,
//   AuthorizeSecurityGroupIngressCommand,
// } = require('@aws-sdk/client-ec2');
 
// /**
// * Finds the latest AMI automatically based on OS.
// */
// async function findLatestAmi(region, os) {
//   const client = new EC2Client({ region });
//   let filters = [];
//   let owner = 'amazon';
 
//   if (/ubuntu/i.test(os)) {
//     owner = '099720109477';
//     filters = [{ Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] }];
//   } else if (/amazon linux/i.test(os)) {
//     owner = '137112412989';
//     filters = [{ Name: 'name', Values: ['amzn2-ami-hvm-*-x86_64-gp2'] }];
//   } else if (/windows/i.test(os)) {
//     owner = 'amazon';
//     filters = [{ Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] }];
//   } else {
//     throw new Error(`Unsupported OS: ${os}`);
//   }
 
//   const { Images } = await client.send(new DescribeImagesCommand({ Owners: [owner], Filters: filters }));
//   if (!Images?.length) throw new Error(`No AMI found for ${os} in ${region}`);
//   return Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate))[0].ImageId;
// }
 
// /**
// * Launches EC2 instance and returns full connection details.
// */
// async function launchInstance({
//   name,
//   os,
//   instanceType,
//   region,
//   storageGb,
//   subnetId,
//   securityGroupIds,
//   keyName,
// }) {
//   const client = new EC2Client({ region });
//   const imageId = await findLatestAmi(region, os);
//   console.log(`✅ Using AMI ${imageId} for ${os}`);
 
//   // Generate temporary credentials
//   const username = /windows/i.test(os) ? 'rdpuser' : 'ubuntu';
//   const password = /windows/i.test(os)
//     ? `Temp@${Math.random().toString(36).slice(-6).toUpperCase()}`
//     : 'Use your SSH key';
 
//   let userData = '';
//   if (/windows/i.test(os)) {
//     userData = `
// <powershell>
// net user ${username} "${password}" /add
// net localgroup "Remote Desktop Users" ${username} /add
// Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server" -Name "fDenyTSConnections" -Value 0
// Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
// </powershell>`;
//   }
 
//   const ni = { DeviceIndex: 0, AssociatePublicIpAddress: true };
//   if (subnetId) ni.SubnetId = subnetId;
//   if (securityGroupIds?.length) ni.Groups = securityGroupIds;
 
//   const params = {
//     ImageId: imageId,
//     InstanceType: instanceType || 't3.large',
//     MinCount: 1,
//     MaxCount: 1,
//     NetworkInterfaces: [ni],
//     BlockDeviceMappings: [
//       {
//         DeviceName: '/dev/sda1',
//         Ebs: { VolumeSize: Number(storageGb) || 50, VolumeType: 'gp3', DeleteOnTermination: true },
//       },
//     ],
//     TagSpecifications: [
//       { ResourceType: 'instance', Tags: [{ Key: 'Name', Value: name || `vm-${Date.now()}` }] },
//     ],
//   };
 
//   if (keyName) params.KeyName = keyName;
//   if (userData) params.UserData = Buffer.from(userData, 'utf-8').toString('base64');
 
//   const run = await client.send(new RunInstancesCommand(params));
//   const instanceId = run?.Instances?.[0]?.InstanceId;
//   console.log(`🚀 Launched instance: ${instanceId}`);
 
//   // Tag instance
//   await client.send(new CreateTagsCommand({
//     Resources: [instanceId],
//     Tags: [{ Key: 'launched-by', Value: 'cloud-ai' }],
//   }));
 
//   // Wait for public IP assignment
//   let publicIp = null;
//   console.log('⏳ Waiting for public IP...');
//   for (let i = 0; i < 25; i++) {
//     await new Promise((r) => setTimeout(r, 8000));
//     const desc = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
//     const inst = desc?.Reservations?.[0]?.Instances?.[0];
//     publicIp = inst?.PublicIpAddress || inst?.NetworkInterfaces?.[0]?.Association?.PublicIp;
//     if (publicIp) break;
//   }
 
//   if (/windows/i.test(os) && securityGroupIds?.length) {
//     try {
//       await client.send(new AuthorizeSecurityGroupIngressCommand({
//         GroupId: securityGroupIds[0],
//         IpPermissions: [{
//           IpProtocol: 'tcp',
//           FromPort: 3389,
//           ToPort: 3389,
//           IpRanges: [{ CidrIp: '0.0.0.0/0' }],
//         }],
//       }));
//       console.log('✅ Opened RDP port (3389)');
//     } catch {
//       console.log('ℹ️ RDP rule already exists');
//     }
//   }
 
//   return {
//     instanceId,
//     name,
//     os,
//     region,
//     instanceType,
//     publicIp: publicIp || 'Pending',
//     credentials: { username, password },
//   };
// }
 
// module.exports = { launchInstance };
const {
  EC2Client,
  RunInstancesCommand,
  DescribeInstancesCommand,
  CreateTagsCommand,
  DescribeImagesCommand,
  AuthorizeSecurityGroupIngressCommand,
} = require('@aws-sdk/client-ec2');
 
/** Get latest AMI by OS */
async function findLatestAmi(region, os) {
  const client = new EC2Client({ region });
  let filters = [];
  let owner = 'amazon';
 
  if (/ubuntu/i.test(os)) {
    owner = '099720109477';
    filters = [{ Name: 'name', Values: ['ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*'] }];
  } else if (/amazon linux/i.test(os)) {
    owner = '137112412989';
    filters = [{ Name: 'name', Values: ['amzn2-ami-hvm-*-x86_64-gp2'] }];
  } else if (/windows/i.test(os)) {
    owner = 'amazon';
    filters = [{ Name: 'name', Values: ['Windows_Server-2022-English-Full-Base-*'] }];
  } else {
    throw new Error(`Unsupported OS: ${os}`);
  }
 
  const { Images } = await client.send(new DescribeImagesCommand({ Owners: [owner], Filters: filters }));
  if (!Images?.length) throw new Error(`No AMI found for ${os}`);
  return Images.sort((a, b) => new Date(b.CreationDate) - new Date(a.CreationDate))[0].ImageId;
}
 
/** Launch instance and return IP + credentials */
async function launchInstance({ name, os, instanceType, region, storageGb, subnetId, securityGroupIds, keyName }) {
  const client = new EC2Client({ region });
  const imageId = await findLatestAmi(region, os);
  console.log(`✅ Using AMI ${imageId} for ${os}`);
 
  // Generate temporary credentials
  const username = /windows/i.test(os) ? `tempuser${Math.floor(Math.random() * 1000)}` : 'ubuntu';
  const password = /windows/i.test(os)
    ? `Temp@${Math.random().toString(36).slice(-6).toUpperCase()}`
    : 'Use SSH key';
 
  let userData = '';
  if (/windows/i.test(os)) {
    userData = `
<powershell>
# Create temp user
net user ${username} "${password}" /add
net localgroup "Remote Desktop Users" ${username} /add
# Enable RDP
Set-ItemProperty -Path "HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server" -Name "fDenyTSConnections" -Value 0
Enable-NetFirewallRule -DisplayGroup "Remote Desktop"
</powershell>`;
  }
 
  const ni = { DeviceIndex: 0, AssociatePublicIpAddress: true };
  if (subnetId) ni.SubnetId = subnetId;
  if (securityGroupIds?.length) ni.Groups = securityGroupIds;
 
  const params = {
    ImageId: imageId,
    InstanceType: instanceType,
    MinCount: 1,
    MaxCount: 1,
    NetworkInterfaces: [ni],
    BlockDeviceMappings: [
      {
        DeviceName: '/dev/sda1',
        Ebs: {
          VolumeSize: Number(storageGb) || 50,
          VolumeType: 'gp3',
          DeleteOnTermination: true,
        },
      },
    ],
    TagSpecifications: [
      { ResourceType: 'instance', Tags: [{ Key: 'Name', Value: name || `vm-${Date.now()}` }] },
    ],
  };
 
  if (keyName) params.KeyName = keyName;
  if (userData) params.UserData = Buffer.from(userData, 'utf-8').toString('base64');
 
  const { Instances } = await client.send(new RunInstancesCommand(params));
  const instanceId = Instances?.[0]?.InstanceId;
  console.log(`🚀 Launched instance: ${instanceId}`);
 
  await client.send(new CreateTagsCommand({
    Resources: [instanceId],
    Tags: [{ Key: 'launched-by', Value: 'cloud-ai' }],
  }));
 
  // Wait for public IP
  let publicIp = null;
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 6000));
    const desc = await client.send(new DescribeInstancesCommand({ InstanceIds: [instanceId] }));
    const inst = desc?.Reservations?.[0]?.Instances?.[0];
    publicIp = inst?.PublicIpAddress || inst?.NetworkInterfaces?.[0]?.Association?.PublicIp;
    if (publicIp) break;
  }
 
  return {
    instanceId,
    name,
    os,
    region,
    instanceType,
    publicIp: publicIp || 'Pending',
    credentials: { username, password },
  };
}
 
module.exports = { launchInstance };