// Azure Backend Service
class AzureService {
    constructor() {
        this.API_BASE_URL = 'http://localhost:3001/api';
    }

    // Get headers with function key
    getHeaders() {
        return {
            'Content-Type': 'application/json',
            'x-functions-key': this.FUNCTION_KEY
        };
    }

    // Fetch user VMs
    async fetchUserVMs(userId) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/get-vms?userId=${userId}`, {
                headers: this.getHeaders()
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to fetch VMs');
        } catch (error) {
            console.error('Error fetching VMs:', error);
            return [];
        }
    }

    // Fetch all VMs (admin)
    async fetchAllVMs() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/get-vms`, {
                headers: this.getHeaders()
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to fetch all VMs');
        } catch (error) {
            console.error('Error fetching all VMs:', error);
            return [];
        }
    }

    // Fetch users
    async fetchUsers() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/get-users`, {
                headers: this.getHeaders()
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to fetch users');
        } catch (error) {
            console.error('Error fetching users:', error);
            return [];
        }
    }

    // Fetch user requests (admin only)
    async fetchUserRequests() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/get-user-requests`, {
                headers: this.getHeaders()
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to fetch user requests');
        } catch (error) {
            console.error('Error fetching user requests:', error);
            return [];
        }
    }

    // Log user request
    async logUserRequest(message, vmDetails, userId) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/log-request`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify({ message, vmDetails, userId })
            });
            
            return response.ok;
        } catch (error) {
            console.error('Error logging user request:', error);
            return false;
        }
    }

    // Fetch user's own requests
    async fetchUserRequests(userId) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/get-user-requests?userId=${userId}`, {
                headers: this.getHeaders()
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to fetch user requests');
        } catch (error) {
            console.error('Error fetching user requests:', error);
            return [];
        }
    }

    // Deploy VM from chat request
    async deployVMFromRequest(requestId, userId) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/deploy-from-request`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify({ requestId, userId })
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to deploy VM from request');
        } catch (error) {
            console.error('Error deploying VM from request:', error);
            throw error;
        }
    }

    // Cancel request
    async cancelRequest(requestId) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/cancel-request`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify({ requestId })
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to cancel request');
        } catch (error) {
            console.error('Error canceling request:', error);
            throw error;
        }
    }

    // Update VM (admin)
    async updateVM(vmId, vmData) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/admin/update-vm`, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify({ vmId, ...vmData })
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to update VM');
        } catch (error) {
            console.error('Error updating VM:', error);
            throw error;
        }
    }

    // Update VM status
    async updateVMStatus(vmId, status) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/admin/vm-status`, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify({ vmId, status })
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to update VM status');
        } catch (error) {
            console.error('Error updating VM status:', error);
            throw error;
        }
    }

    // Delete VM (admin)
    async deleteVMAdmin(vmId) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/admin/delete-vm`, {
                method: 'DELETE',
                headers: this.getHeaders(),
                body: JSON.stringify({ vmId })
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to delete VM');
        } catch (error) {
            console.error('Error deleting VM:', error);
            throw error;
        }
    }

    // Create VM
    async createVM(vmData) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/create-vm`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(vmData)
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to create VM');
        } catch (error) {
            console.error('Error creating VM:', error);
            throw error;
        }
    }

    // Chat with AI
    async sendChatMessage(message, userId) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/chat`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify({ message, userId })
            });
            
            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to send chat message');
        } catch (error) {
            console.error('Error sending chat message:', error);
            throw error;
        }
    }
}

window.AzureService = AzureService;