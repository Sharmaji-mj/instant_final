// Admin Service for VM Management
class AdminService {
    constructor() {
        this.API_BASE_URL = 'http://localhost:3000/api';
    }

    // Fetch all user VMs for admin dashboard
    async fetchAllUserVMs() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/admin/all-vms`, {
                headers: {
                    'user-id': localStorage.getItem('userId'),
                    'admin-token': localStorage.getItem('adminToken')
                }
            });

            if (response.ok) {
                return await response.json();
            }
            throw new Error('Failed to fetch VMs');
        } catch (error) {
            console.error('Error fetching all VMs:', error);
            return [];
        }
    }

    // Update VM analytics
    updateAnalytics(vms) {
        const osCount = {};
        const instanceCount = {};
        let totalCost = 0;

        vms.forEach(vm => {
            osCount[vm.os] = (osCount[vm.os] || 0) + 1;
            instanceCount[vm.instanceType] = (instanceCount[vm.instanceType] || 0) + 1;
            totalCost += parseFloat(vm.costHourly || 0);
        });

        // Most popular OS
        const popularOS = Object.keys(osCount).reduce((a, b) => osCount[a] > osCount[b] ? a : b, 'None');
        document.getElementById('popular-os').textContent = popularOS;
        document.getElementById('os-count').textContent = `${osCount[popularOS] || 0} instances`;

        // Most used instance
        const popularInstance = Object.keys(instanceCount).reduce((a, b) => instanceCount[a] > instanceCount[b] ? a : b, 'None');
        document.getElementById('popular-instance').textContent = popularInstance;
        document.getElementById('instance-count').textContent = `${instanceCount[popularInstance] || 0} instances`;

        // Average cost
        const avgCost = vms.length > 0 ? (totalCost / vms.length).toFixed(3) : '0.000';
        document.getElementById('avg-cost').textContent = `$${avgCost}`;
        document.getElementById('total-vms-count').textContent = `${vms.length} total VMs`;
    }

    // Display all user VMs in admin table
    displayUserVMs(vms) {
        const tbody = document.getElementById('user-vm-selections');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (vms.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8">No VMs found</td></tr>';
            return;
        }

        vms.forEach(vm => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${vm.userId}</td>
                <td>${vm.name || vm.id}</td>
                <td>${vm.os}</td>
                <td>${vm.instanceType || 'N/A'}</td>
                <td>$${vm.costHourly}/hr</td>
                <td><span class="status-label status-${vm.status.toLowerCase()}">${vm.status}</span></td>
                <td>${new Date(vm.createdAt).toLocaleDateString()}</td>
                <td>
                    <button class="action-btn" onclick="editVM('${vm.id}')" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" onclick="adminDeleteVM('${vm.id}')" title="Delete"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

window.AdminService = AdminService;