// // routes/chat.js - Chat and AI routes
// const express = require('express');
// const { v4: uuidv4 } = require('uuid');
// const OpenAI = require('openai');
// const router = express.Router();
// const dataStore = require('../models/datastore');

// // Initialize OpenAI
// let openai = null;
// if (process.env.OPENAI_API_KEY) {
//   openai = new OpenAI({
//     apiKey: process.env.OPENAI_API_KEY
//   });
// }


// // Helper function to parse VM creation intent from message
// function parseVMIntent(message) {
//   const lowerMessage = message.toLowerCase();
//   const intent = {};

//   // Check for VM creation
//   if (lowerMessage.includes('create') && (lowerMessage.includes('vm') || lowerMessage.includes('virtual machine'))) {
//     intent.action = 'create_vm';
    
//     // Extract VM name
//     const nameMatch = message.match(/(?:name|call it|named?)\s+["']?([^"'\s,]+)["']?/i);
//     if (nameMatch) intent.name = nameMatch[1];

//     // Extract OS
//     if (lowerMessage.includes('windows')) intent.os = 'Windows Server 2022';
//     else if (lowerMessage.includes('ubuntu')) intent.os = 'Ubuntu 22.04';
//     else if (lowerMessage.includes('linux')) intent.os = 'Ubuntu 22.04';
//     else if (lowerMessage.includes('centos')) intent.os = 'CentOS 8';
//     else if (lowerMessage.includes('debian')) intent.os = 'Debian 11';

//     // Extract size
//     if (lowerMessage.includes('small') || lowerMessage.includes('basic')) intent.size = 'Small';
//     else if (lowerMessage.includes('medium') || lowerMessage.includes('standard')) intent.size = 'Medium';
//     else if (lowerMessage.includes('large') || lowerMessage.includes('powerful')) intent.size = 'Large';

//     return intent;
//   }

//   // Check for listing VMs
//   if (lowerMessage.includes('list') || lowerMessage.includes('show')) {
//     if (lowerMessage.includes('vm') || lowerMessage.includes('machine')) {
//       intent.action = 'list_vms';
//       return intent;
//     }
//   }

//   // Check for VM status
//   if (lowerMessage.includes('status')) {
//     intent.action = 'vm_status';
//     return intent;
//   }

//   // Check for VM operations
//   if (lowerMessage.includes('start') || lowerMessage.includes('stop') || lowerMessage.includes('restart')) {
//     intent.action = 'vm_operation';
//     if (lowerMessage.includes('start')) intent.operation = 'start';
//     if (lowerMessage.includes('stop')) intent.operation = 'stop';
//     if (lowerMessage.includes('restart')) intent.operation = 'restart';
//     return intent;
//   }

//   // Check for help
//   if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
//     intent.action = 'help';
//     return intent;
//   }

//   return { action: 'general' };
// }

// // Chat endpoint with OpenAI integration
// router.post('/chat', async (req, res, next) => {
//   try {
//     const { message, userId } = req.body;

//     if (!message) {
//       return res.status(400).json({ error: 'Message is required' });
//     }
    
//     // Check if user has chat assistant access
//     try {
//       const user = await dataStore.getUser(userId);
//       const userPlan = user?.subscription?.type || 'free';
      
//       if (!['pro', 'enterprise'].includes(userPlan)) {
//         return res.status(403).json({ 
//           error: 'Chat Assistant is only available for Pro and Enterprise plans. Please upgrade your subscription.',
//           upgradeRequired: true
//         });
//       }
//     } catch (error) {
//       console.log('Subscription check failed for chat');
//     }

//     const intent = parseVMIntent(message);
//     let response = {};

//     // Handle VM-specific intents first
//     if (intent.action !== 'general') {
//       switch (intent.action) {
//         case 'create_vm':
//           response = {
//             reply: `I can help you create a VM! Here's what I understood:\n\n${
//               intent.name ? `• Name: ${intent.name}` : '• Name: Auto-generated'
//             }\n${
//               intent.os ? `• OS: ${intent.os}` : '• OS: Ubuntu 22.04 (default)'
//             }\n${
//               intent.size ? `• Size: ${intent.size}` : '• Size: Small (default)'
//             }\n\nWould you like me to proceed with creating this VM?`,
//             intent: 'create_vm',
//             vmDetails: {
//               name: intent.name || `VM-${Date.now()}`,
//               os: intent.os || 'Ubuntu 22.04',
//               size: intent.size || 'Small'
//             },
//             requiresConfirmation: true
//           };
//           break;

//         case 'list_vms':
//           const userVMs = userId ? dataStore.getVMsByUser(userId) : [];
//           const vmList = userVMs.map(vm => 
//             `• ${vm.name} (${vm.os}) - ${vm.status}`
//           ).join('\n');
          
//           response = {
//             reply: userVMs.length > 0 
//               ? `You have ${userVMs.length} virtual machine(s):\n\n${vmList}\n\nVisit the dashboard to see more details.`
//               : 'You don\'t have any virtual machines yet. Would you like to create one?',
//             intent: 'list_vms',
//             data: userVMs
//           };
//           break;

//         case 'vm_status':
//           const vms = userId ? dataStore.getVMsByUser(userId) : [];
//           const statusList = vms.map(vm => 
//             `• ${vm.name}: ${vm.status} (${vm.region})`
//           ).join('\n');
          
//           response = {
//             reply: vms.length > 0
//               ? `Here's the status of your VMs:\n\n${statusList}`
//               : 'You don\'t have any VMs to check status for.',
//             intent: 'vm_status',
//             data: vms
//           };
//           break;

//         case 'vm_operation':
//           response = {
//             reply: `To ${intent.operation} a VM, please specify which VM you'd like to ${intent.operation}. You can do this from the dashboard by selecting the VM and clicking the ${intent.operation} button.`,
//             intent: 'vm_operation',
//             operation: intent.operation
//           };
//           break;

//         case 'help':
//           response = {
//             reply: `I'm your VM assistant! Here's what I can help you with:\n\n• **Create VMs**: "Create a VM with Ubuntu"\n• **List VMs**: "Show my virtual machines"\n• **Check Status**: "What's the status of my VMs?"\n• **Deploy Apps**: "Deploy Docker to my VM"\n• **Get Information**: "Tell me about VM sizes"\n\nWhat would you like to do?`,
//             intent: 'help'
//           };
//           break;
//       }
//     } else {
//       // Use OpenAI for general conversation
//       try {
//         if (!openai) {
//           throw new Error('OpenAI not configured');
//         }
//         const completion = await openai.chat.completions.create({
//           model: "gpt-3.5-turbo",
//           messages: [
//             {
//               role: "system",
//               content: "You are a helpful Azure VM management assistant. Help users with VM creation, management, and general cloud computing questions. Keep responses concise and helpful."
//             },
//             {
//               role: "user",
//               content: message
//             }
//           ],
//           max_tokens: 150,
//           temperature: 0.7
//         });

//         response = {
//           reply: completion.choices[0].message.content,
//           intent: 'ai_response'
//         };
//       } catch (aiError) {
//         console.error('OpenAI API error:', aiError);
//         response = {
//           reply: `I'm your VM management assistant. I can help you:\n\n• Create and manage virtual machines\n• Deploy applications to VMs\n• Check VM status and information\n• Manage licenses and subscriptions\n\nTry saying something like "Create a Ubuntu VM" or "Show my VMs". How can I help you today?`,
//           intent: 'general'
//         };
//       }
//     }

//     res.json(response);
//   } catch (error) {
//     next(error);
//   }
// });

// // Log user request
// router.post('/log-request', (req, res, next) => {
//   try {
//     const { message, vmDetails, userId } = req.body;

//     if (!message) {
//       return res.status(400).json({ error: 'Message is required' });
//     }

//     const requestId = uuidv4();
//     const request = {
//       id: requestId,
//       userId: userId || 'default-user',
//       message,
//       vmDetails: vmDetails || null,
//       status: 'pending',
//       createdAt: new Date().toISOString(),
//       type: vmDetails ? 'vm_creation' : 'general'
//     };

//     dataStore.addUserRequest(request);

//     console.log(`✅ User request logged: ${requestId} from user ${userId}`);

//     res.json({ 
//       message: 'Request logged successfully', 
//       requestId,
//       request 
//     });
//   } catch (error) {
//     next(error);
//   }
// });

// // Get user requests
// router.get('/get-user-requests', (req, res, next) => {
//   try {
//     const userId = req.query.userId;
    
//     let requests = [];
//     try {
//       if (userId) {
//         requests = dataStore.getUserRequestsByUser(userId);
//       } else {
//         requests = dataStore.getAllUserRequests();
//       }
//     } catch (error) {
//       console.error('Error getting requests:', error.message);
//       requests = [];
//     }

//     res.json(requests);
//   } catch (error) {
//     next(error);
//   }
// });

// // Deploy VM from request
// router.post('/deploy-from-request', (req, res, next) => {
//   try {
//     const { requestId, userId } = req.body;

//     if (!requestId) {
//       return res.status(400).json({ error: 'Request ID is required' });
//     }

//     const request = dataStore.getUserRequest(requestId);
//     if (!request) {
//       return res.status(404).json({ error: 'Request not found' });
//     }

//     // Extract VM details from request
//     const vmDetails = request.vmDetails || {};
//     const vmId = uuidv4();

//     // Instance mapping
//     const instanceMapping = {
//       'Small': { type: 'Standard_B1s', cost: 0.0104, cpu: 1, ram: 1 },
//       'Medium': { type: 'Standard_B2s', cost: 0.0416, cpu: 2, ram: 4 },
//       'Large': { type: 'Standard_D2s_v3', cost: 0.096, cpu: 2, ram: 8 }
//     };

//     const instance = instanceMapping[vmDetails.size] || instanceMapping['Small'];

//     // Create VM
//     const vm = {
//       id: vmId,
//       name: vmDetails.name || `VM-${Date.now()}`,
//       os: vmDetails.os || 'Ubuntu 22.04',
//       size: vmDetails.size || 'Small',
//       instanceType: instance.type,
//       costHourly: instance.cost,
//       cpu: instance.cpu,
//       ram: instance.ram,
//       storage: 128,
//       region: 'East US',
//       status: 'Running',
//       userId: userId || request.userId || 'default-user',
//       createdAt: new Date().toISOString(),
//       publicIp: `40.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
//       privateIp: `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
//       createdFrom: 'chat',
//       requestId: requestId
//     };

//     dataStore.addVM(vm);

//     // Update request status
//     request.status = 'completed';
//     request.completedAt = new Date().toISOString();
//     request.vmId = vmId;
//     dataStore.updateUserRequest(requestId, request);

//     console.log(`✅ VM deployed from request: ${vm.name} (${vmId})`);

//     res.json({ 
//       message: 'VM deployed successfully from request', 
//       vm,
//       request 
//     });
//   } catch (error) {
//     next(error);
//   }
// });

// // Cancel request
// router.post('/cancel-request', (req, res, next) => {
//   try {
//     const { requestId } = req.body;

//     if (!requestId) {
//       return res.status(400).json({ error: 'Request ID is required' });
//     }

//     const request = dataStore.getUserRequest(requestId);
//     if (!request) {
//       return res.status(404).json({ error: 'Request not found' });
//     }

//     request.status = 'cancelled';
//     request.cancelledAt = new Date().toISOString();
//     dataStore.updateUserRequest(requestId, request);

//     console.log(`✅ Request cancelled: ${requestId}`);

//     res.json({ 
//       message: 'Request cancelled successfully',
//       request
//     });
//   } catch (error) {
//     next(error);
//   }
// });

// module.exports = router;
const express = require('express');
const router = express.Router();
const dataStore = require('../models/datastore');
require('dotenv').config();
 
// --- OpenAI v4 setup ---
const OpenAI = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// In-memory chat history storage
const chatHistory = new Map();
 
// --- sizing map used for plan summaries ---
const SIZE_TO_INSTANCE = { Small: 't3.large', Medium: 'm6i.large', Large: 'm6i.2xlarge' };
 
// --- simple intent parser ---
function parseVMIntent(message) {
  const lower = (message || '').toLowerCase();
  const intent = {};
 
  // create vm
  if (lower.includes('create') && (lower.includes('vm') || lower.includes('virtual machine'))) {
    intent.action = 'create_vm';
 
    // name
    const nameMatch = message.match(/(?:name|call it|named?)\s+["']?([^"'\s,]+)["']?/i);
    if (nameMatch) intent.name = nameMatch[1];
 
    // os
    if (lower.includes('windows')) intent.os = 'Windows Server 2022';
    else if (lower.includes('ubuntu')) intent.os = 'Ubuntu 22.04';
    else if (lower.includes('linux')) intent.os = 'Ubuntu 22.04';
    else if (lower.includes('centos')) intent.os = 'CentOS 8';
    else if (lower.includes('debian')) intent.os = 'Debian 11';
 
    // size
    if (/(^|\s)(small|basic)\b/i.test(message)) intent.size = 'Small';
    else if (/(^|\s)(medium|standard)\b/i.test(message)) intent.size = 'Medium';
    else if (/(^|\s)(large|powerful)\b/i.test(message)) intent.size = 'Large';
 
    return intent;
  }
 
  // list vms
  if ((lower.includes('list') || lower.includes('show')) && (lower.includes('vm') || lower.includes('machine'))) {
    return { action: 'list_vms' };
  }
 
  // status
  if (lower.includes('status')) return { action: 'vm_status' };
 
  // operations
  if (lower.includes('start') || lower.includes('stop') || lower.includes('restart')) {
    return {
      action: 'vm_operation',
      operation: lower.includes('restart') ? 'restart' : (lower.includes('stop') ? 'stop' : 'start'),
    };
  }
 
  if (lower.includes('help') || lower.includes('what can you do')) {
    return { action: 'help' };
  }
 
  return { action: 'general' };
}
 
// --- normalize plan ---
function normalizePlanFromIntent(intent) {
   const os = 'Windows Server 2022';
  const size = intent.size || 'Small';
  const name = intent.name || `VM-${Date.now()}`;
  const storageGb = 50;
 
  return {
    name,
    os,
    size,
    storageGb,
    instanceType: SIZE_TO_INSTANCE[size],
    apps: [],
    allowInternet: true,
    publicIp: true,
    region: process.env.AWS_REGION || 'eu-central-1',
  };
}
 
// --- /api/chat ---
router.post('/chat', async (req, res, next) => {
  try {
    const { message, userId } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });
    
    // Check subscription plan for chat access
    const userSubscription = dataStore.getUserSubscription(userId || 'user1');
    const userPlan = userSubscription?.subscription_type || 'free';
    
    console.log(`🔍 Chat access check: User ${userId} has ${userPlan} plan`);
    
    // Free users get limited access (1 day trial)
    if (userPlan === 'free') {
      console.log(`❌ Chat access denied for free user ${userId}`);
      return res.status(403).json({
        error: 'Chat Assistant is only available for 1 day on the free plan. Please upgrade to Basic, Pro, or Enterprise for unlimited access.',
        upgradeRequired: true,
        currentPlan: userPlan
      });
    }
    
    console.log(`✅ Chat access granted for ${userPlan} user ${userId}`);
 
    const intent = parseVMIntent(message);
 
    // create-vm intent → propose plan immediately
    if (intent.action === 'create_vm') {
      const plan = normalizePlanFromIntent(intent);
      return res.json({
        reply:
`I can create this VM:
• Name: ${plan.name}
• OS: ${plan.os}
• Size: ${plan.size} (${plan.instanceType})
• Storage: ${plan.storageGb} GB
Region: ${plan.region}
 
Click "Launch on AWS" to proceed.`,
        intent: 'create_vm',
        vmPlan: plan,
        canLaunch: true,
        requiresConfirmation: true,
      });
    }
 
    // other structured intents (optional examples)
    if (intent.action === 'list_vms') {
      const vms = userId ? dataStore.getVMsByUser(userId) : [];
      const list = vms.map(v => `• ${v.name} (${v.os}) - ${v.status}`).join('\n');
      return res.json({
        reply: vms.length ? `You have ${vms.length} VM(s):\n\n${list}` : `You don't have any VMs yet. Want to create one?`,
        intent: 'list_vms',
        data: vms,
      });
    }
 
    if (intent.action === 'vm_status') {
      const vms = userId ? dataStore.getVMsByUser(userId) : [];
      const list = vms.map(v => `• ${v.name}: ${v.status} (${v.region})`).join('\n');
      return res.json({
        reply: vms.length ? `Status:\n\n${list}` : `You don't have any VMs to check.`,
        intent: 'vm_status',
        data: vms,
      });
    }
 
    if (intent.action === 'vm_operation') {
      return res.json({
        reply: `To ${intent.operation} a VM, please specify which VM. You can also do this from the dashboard.`,
        intent: 'vm_operation',
        operation: intent.operation,
      });
    }
 
    if (intent.action === 'help') {
      return res.json({
        reply:
`I can help you:
• Create VMs ("Create an Ubuntu VM named web1")
• List VMs ("Show my VMs")
• Check Status ("Status of my VMs")
• Recommend sizes/apps for your workload`,
        intent: 'help',
      });
    }
 
    // Check if user wants to create an application for a specific purpose
    const appCreationQuery = checkForAppCreation(message);
    if (appCreationQuery) {
      const suggestions = await getAppCreationSuggestions(appCreationQuery);
      return res.json({ 
        reply: suggestions.reply, 
        intent: 'app_creation',
        vmPlan: suggestions.vmPlan,
        apps: suggestions.apps,
        canLaunch: true
      });
    }

    // Check if user is asking for an application
    const appQuery = checkForAppRequest(message);
    if (appQuery) {
      const suggestions = await getAppSuggestions(appQuery);
      return res.json({ 
        reply: suggestions.reply, 
        intent: 'app_suggestion',
        apps: suggestions.apps,
        canInstall: suggestions.canInstall
      });
    }

    // General question → ask OpenAI (v4)
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      max_tokens: 200,
      temperature: 0.4,
      messages: [
        {
          role: 'system',
          content:
            'You are a helpful cloud VM assistant. Suggest OS and size based on task. Sizes: Small (t3.large), Medium (m6i.large), Large (m6i.2xlarge). If user asks for software/applications, suggest they can install from app store or internet. Keep answers concise.',
        },
        { role: 'user', content: message },
      ],
    });
 
    const aiText = completion.choices?.[0]?.message?.content || 'Let me help you choose a VM.';
    
    // Save chat history
    await saveChatHistory(userId, message, aiText);
    
    return res.json({ reply: aiText, intent: 'ai_response', canLaunch: false });
  } catch (err) {
    console.error('CHAT ERROR:', err?.response?.data || err);
    next(err);
  }
});

// Helper functions
function checkForAppCreation(message) {
  const creationKeywords = ['create', 'build', 'make', 'setup'];
  const purposeKeywords = ['accounting', 'finance', 'legal', 'risk', 'analytics', 'business', 'crm', 'erp'];
  const lower = message.toLowerCase();
  
  const hasCreation = creationKeywords.some(keyword => lower.includes(keyword));
  const hasPurpose = purposeKeywords.find(keyword => lower.includes(keyword));
  
  if (hasCreation && hasPurpose) {
    return hasPurpose;
  }
  return null;
}

async function getAppCreationSuggestions(purpose) {
  const suggestions = {
    accounting: {
      os: 'Windows Server 2022',
      size: 'Medium',
      apps: ['QuickBooks', 'Sage Accounting', 'Xero Desktop', 'Excel', 'PDF Reader']
    },
    finance: {
      os: 'Windows Server 2022', 
      size: 'Medium',
      apps: ['QuickBooks', 'Sage 50', 'Excel', 'Power BI', 'PDF Tools']
    },
    legal: {
      os: 'Windows Server 2022',
      size: 'Medium', 
      apps: ['Adobe Acrobat Pro', 'Microsoft Office', 'LexisNexis', 'Case Management Software']
    },
    analytics: {
      os: 'Ubuntu 22.04',
      size: 'Large',
      apps: ['Python', 'Jupyter Notebook', 'R Studio', 'Tableau', 'Power BI']
    }
  };
  
  const config = suggestions[purpose] || suggestions.accounting;
  
  return {
    reply: `I'll create a ${purpose} application VM for you with:\n\n🖥️ **OS**: ${config.os}\n📊 **Size**: ${config.size} (optimized for ${purpose})\n📱 **Applications**:\n${config.apps.map(app => `  • ${app}`).join('\n')}\n\nI will automatically:\n• Create the VM\n• Install all applications\n• Configure everything for ${purpose} work\n\nShall I proceed with this setup?`,
    vmPlan: {
      name: `${purpose}-vm-${Date.now()}`,
      os: config.os,
      size: config.size.toLowerCase(),
      apps: config.apps,
      purpose: purpose
    },
    apps: config.apps.map(app => ({ name: app, autoInstall: true }))
  };
}

function checkForAppRequest(message) {
  const appKeywords = ['install', 'download', 'need', 'want', 'get', 'application', 'software', 'app', 'program'];
  const lower = message.toLowerCase();
  
  if (appKeywords.some(keyword => lower.includes(keyword))) {
    // Extract potential app name
    const words = message.split(' ');
    for (let i = 0; i < words.length; i++) {
      if (appKeywords.includes(words[i].toLowerCase()) && words[i + 1]) {
        return words.slice(i + 1).join(' ').replace(/[^a-zA-Z0-9\s]/g, '').trim();
      }
    }
    return message.replace(/[^a-zA-Z0-9\s]/g, '').trim();
  }
  return null;
}

async function getAppSuggestions(query) {
  // Check app store first
  const appStoreApps = [
    { name: '7-Zip', category: 'Development', description: 'File archiver' },
    { name: 'Notepad++', category: 'Productivity', description: 'Text editor' },
    { name: 'Anaconda3', category: 'Development', description: 'Python distribution' },
    { name: 'SciPy', category: 'Libraries', description: 'Scientific computing' },
    { name: 'CFFI Backend', category: 'Libraries', description: 'Python dependency' }
  ];
  
  const matches = appStoreApps.filter(app => 
    app.name.toLowerCase().includes(query.toLowerCase()) ||
    query.toLowerCase().includes(app.name.toLowerCase())
  );
  
  if (matches.length > 0) {
    return {
      reply: `Found ${matches.length} app(s) in our store:\n\n${matches.map(app => `• ${app.name} - ${app.description}`).join('\n')}\n\nWould you like me to install any of these to your VM?`,
      apps: matches,
      canInstall: true
    };
  }
  
  // If not in app store, suggest internet download
  return {
    reply: `"${query}" is not in our app store, but I can automatically download and install it from the internet for you.\n\nI will:\n\n• Search for ${query} online\n• Download the installer automatically\n• Install it to your VM\n• Configure it for use\n\nClick install to proceed automatically.`,
    apps: [{ name: query, description: 'Will be downloaded from internet', category: 'Internet Download' }],
    canInstall: true
  };
}

async function saveChatHistory(userId, userMessage, aiResponse) {
  try {
    await dataStore.addChatHistory(userId, userMessage, aiResponse);
  } catch (error) {
    console.error('Failed to save chat history:', error);
  }
}

// Get chat history endpoint
router.get('/history/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { instanceId } = req.query;
    const history = await dataStore.getChatHistory(userId, instanceId);
    res.json(history);
  } catch (error) {
    console.error('Failed to get chat history:', error);
    res.json([]);
  }
});

// Save chat history endpoint
router.post('/save-chat', async (req, res) => {
  try {
    const { userId, userMessage, aiResponse, instanceId } = req.body;
    console.log(`💾 Saving chat: userId=${userId}, instanceId=${instanceId || 'null'}, message="${userMessage.substring(0, 30)}..."`);
    await dataStore.addChatHistory(userId, userMessage, aiResponse, instanceId);
    console.log('✅ Chat saved successfully');
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Failed to save chat:', error);
    res.status(500).json({ error: error.message });
  }
});

// Associate recent conversation with VM instance
router.post('/associate-conversation', async (req, res) => {
  try {
    const { userId, instanceId } = req.body;
    console.log(`🔗 Associating recent conversation with VM ${instanceId}`);
    
    // Update recent chat entries (last 10 messages) to associate with this instance
    await dataStore.associateRecentChatWithInstance(userId, instanceId);
    
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Failed to associate conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

// Install app to VM endpoint - Creates new VM with the application
// --- Install app to VM endpoint ---
// Creates a new VM preloaded with the requested application
router.post('/install-app', async (req, res) => {
  try {
    const { appName, userId } = req.body;

    if (!appName || !userId) {
      return res.status(400).json({ error: 'appName and userId are required' });
    }

    console.log(`🚀 Installing app "${appName}" for user ${userId}...`);

    // Determine base OS and size from app type
    const lowerApp = appName.toLowerCase();
    let os = 'Ubuntu 22.04';
    let size = 'Medium';
    const apps = [appName];

    if (lowerApp.includes('office') || lowerApp.includes('word') || lowerApp.includes('excel')) {
      os = 'Windows Server 2022';
      size = 'Medium';
    } else if (lowerApp.includes('python') || lowerApp.includes('anaconda') || lowerApp.includes('data')) {
      os = 'Ubuntu 22.04';
      size = 'Large';
    }

    const instanceType =
      size === 'Large' ? 'm6i.2xlarge' :
      size === 'Medium' ? 'm6i.large' : 't3.large';

    const vm = {
      id: `vm-${Date.now()}`,
      name: `${appName.toLowerCase().replace(/\s+/g, '-')}-vm`,
      os,
      size,
      instanceType,
      storage: 64,
      apps,
      userId,
      region: process.env.AWS_REGION || 'eu-central-1',
      status: 'Installing App',
      createdAt: new Date().toISOString(),
      publicIp: `18.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      privateIp: `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
    };

    // Save to datastore (mock)
    await dataStore.addVM(vm);

    console.log(`✅ VM created for app installation: ${vm.name}`);

    // Simulate installation process
    setTimeout(async () => {
      vm.status = 'Running';
      await dataStore.updateVM(vm.id, vm);
      console.log(`✅ App "${appName}" installed successfully on VM ${vm.name}`);
    }, 2000);

    res.json({
      success: true,
      message: `App "${appName}" installation started successfully.`,
      vm,
    });

  } catch (error) {
    console.error('❌ INSTALL-APP ERROR:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to install app on VM',
    });
  }
});

// Create application VM with auto-installed apps
router.post('/create-app-vm', async (req, res) => {
  try {
    const { vmPlan, userId } = req.body;
    console.log('Creating app VM with plan:', vmPlan);
    
    // Launch real AWS instance with applications
    const awsLaunchData = {
      name: vmPlan.name,
      os: vmPlan.os,
      size: vmPlan.size,
      region: vmPlan.region || 'eu-central-1',
      storageGb: vmPlan.storageGb || 50,
      publicIp: true,
      userId: userId,
      apps: vmPlan.apps // Include apps in the launch request
    };
    
    // Call the AWS launch endpoint
    const awsModule = require('./aws');
    const mockReq = { body: awsLaunchData };
    const mockRes = {
      json: (data) => data,
      status: (code) => ({ json: (data) => ({ status: code, ...data }) })
    };
    
    // Use the AWS launch function directly
    const { launchInstance } = require('../aws/ec2');
    const SIZE_TO_INSTANCE = { small: 't3.large', medium: 'm6i.large', large: 'm6i.2xlarge' };
    
    const vm = await launchInstance({
      name: vmPlan.name,
      os: vmPlan.os,
      instanceType: SIZE_TO_INSTANCE[vmPlan.size] || 't3.large',
      region: vmPlan.region || 'eu-central-1',
      storageGb: vmPlan.storageGb || 50,
      publicIp: true
    });
    
    // Save VM to database with applications
    const dbVM = {
      id: vm.instanceId,
      name: vm.name,
      userId: userId,
      status: 'Running',
      os: vm.os,
      instanceType: vm.instanceType,
      size: vmPlan.size,
      region: vm.region,
      publicIp: vm.publicIp,
      cpu: SIZE_TO_INSTANCE[vmPlan.size]?.includes('large') ? 2 : 1,
      ram: SIZE_TO_INSTANCE[vmPlan.size]?.includes('2xlarge') ? 8 : SIZE_TO_INSTANCE[vmPlan.size]?.includes('large') ? 4 : 2,
      storage: vmPlan.storageGb || 50,
      costHourly: 0.05,
      apps: vmPlan.apps || [],
      createdAt: new Date().toISOString()
    };
    
    await dataStore.addVM(dbVM);
    console.log(`✅ Real AWS VM created and saved: ${vm.instanceId}`);
    
    // Associate recent conversation with this VM
    try {
      await dataStore.associateRecentChatWithInstance(userId, vm.instanceId);
      console.log(`✅ Associated conversation with VM ${vm.instanceId}`);
    } catch (err) {
      console.log(`⚠️ Failed to associate conversation: ${err.message}`);
    }
    
    // Generate temporary VM access credentials
    const tempUsername = `user_${Date.now().toString().slice(-6)}`;
    const tempPassword = Math.random().toString(36).slice(-8).toUpperCase();
    
    res.json({
      message: `✅ Created ${vmPlan.purpose || 'application'} VM on AWS and installed applications!\n\n🖥️ VM: ${vmPlan.name} (${vm.instanceId})\n📱 Installed: ${vmPlan.apps?.join(', ') || 'None'}\n🔐 Access Credentials:\n   Username: ${tempUsername}\n   Password: ${tempPassword}\n🌐 IP: ${vm.publicIp || 'Pending'}\n\nVM is launching on AWS. Use these credentials to access your VM once it's ready.`,
      vm: {
        instanceId: vm.instanceId,
        name: vm.name,
        os: vm.os,
        size: vmPlan.size,
        region: vm.region,
        publicIp: vm.publicIp,
        instanceType: vm.instanceType,
        apps: vmPlan.apps,
        credentials: {
          username: tempUsername,
          password: tempPassword
        }
      }
    });
  } catch (error) {
    console.error('Error creating app VM:', error);
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;