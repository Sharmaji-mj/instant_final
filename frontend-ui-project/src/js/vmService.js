// Shared VM Service for Chat-to-Dashboard Integration
class VMService {
    constructor() {
        this.API_BASE_URL = 'http://localhost:3000/api';
    }

    // Parse chat message for VM creation intent
    parseVMRequest(message) {
        const vmRequest = {
            intent: null,
            vmName: null,
            os: null,
            instanceType: null,
            specs: null
        };

        const lowerMessage = message.toLowerCase();

        // Check for VM creation intent
        if (lowerMessage.includes('create') && (lowerMessage.includes('vm') || lowerMessage.includes('virtual machine'))) {
            vmRequest.intent = 'create_vm';
        }

        // Extract VM name
        const nameMatch = message.match(/(?:name|call it|named?)\s+["']?([^"'\s,]+)["']?/i);
        if (nameMatch) vmRequest.vmName = nameMatch[1];

        // Extract OS
        if (lowerMessage.includes('windows')) vmRequest.os = 'Windows';
        else if (lowerMessage.includes('ubuntu') || lowerMessage.includes('linux')) vmRequest.os = 'Linux';

        // Extract VM size
        if (lowerMessage.includes('small') || lowerMessage.includes('basic')) vmRequest.size = 'Small';
        else if (lowerMessage.includes('medium') || lowerMessage.includes('standard')) vmRequest.size = 'Medium';
        else if (lowerMessage.includes('large') || lowerMessage.includes('powerful')) vmRequest.size = 'Large';

        return vmRequest;
    }

    // Create VM from chat request
    async createVMFromChat(vmRequest, userId) {
        const vmData = {
            name: vmRequest.vmName || `VM-${Date.now()}`,
            os: vmRequest.os || 'Linux',
            size: vmRequest.size || 'Small',
            userId: userId
        };

        try {
            const response = await fetch(`${this.API_BASE_URL}/vms`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(vmData)
            });

            if (response.ok) {
                const result = await response.json();
                return {
                    success: true,
                    vm: result.vm,
                    message: result.message
                };
            } else {
                const error = await response.json();
                throw new Error(error.error || 'Failed to create VM');
            }
        } catch (error) {
            return {
                success: false,
                message: `❌ Failed to create VM: ${error.message}`
            };
        }
    }

    // Get instance cost mapping
    getInstanceCost(instanceType) {
        const costs = {
            'Standard_B1s': 0.0104,
            'Standard_B2s': 0.0416,
            'Standard_D2s_v3': 0.096,
            'Standard_D4s_v3': 0.192
        };
        return costs[instanceType] || 0.05;
    }

    // Generate AI response for VM creation
    generateVMResponse(message) {
        const vmRequest = this.parseVMRequest(message);
        
        if (vmRequest.intent === 'create_vm') {
            return {
                isVMRequest: true,
                vmRequest: vmRequest,
                confirmationMessage: `I'll help you create a VM! Here's what I understood:\n\n${vmRequest.vmName ? `• Name: ${vmRequest.vmName}` : '• Name: Auto-generated'}\n${vmRequest.os ? `• OS: ${vmRequest.os}` : '• OS: Ubuntu 22.04 (default)'}\n${vmRequest.instanceType ? `• Instance: ${vmRequest.instanceType}` : '• Instance: Standard_B1s (default)'}\n\nShall I proceed with creating this VM?`
            };
        }

        return { isVMRequest: false };
    }
}

// Export for use in other files
window.VMService = VMService;