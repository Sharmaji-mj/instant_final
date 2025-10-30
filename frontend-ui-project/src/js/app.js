// API Configuration
const API_BASE_URL = 'http://localhost:3000/api'; // Change to your backend URL

// Global data storage
let appStoreData = [];
let virtualMachines = [];

// Initialize Azure App Store
document.addEventListener('DOMContentLoaded', function() {
    initializeAppStore();
});

async function initializeAppStore() {
    try {
        showLoadingState();
        await Promise.all([
            fetchApps(),
            fetchVirtualMachines()
        ]);
        populateAppGrid();
        setupEventListeners();
        hideLoadingState();
    } catch (error) {
        console.error('Failed to initialize app store:', error);
        showErrorState();
    }
}

async function fetchApps() {
    try {
        const response = await fetch(`${API_BASE_URL}/apps`);
        if (!response.ok) throw new Error('Failed to fetch apps');
        appStoreData = await response.json();
    } catch (error) {
        console.error('Error fetching apps:', error);
        appStoreData = [];
    }
}

async function fetchVirtualMachines() {
    try {
        const response = await fetch(`${API_BASE_URL}/virtual-machines`);
        if (!response.ok) throw new Error('Failed to fetch VMs');
        virtualMachines = await response.json();
        populateVMDropdown();
    } catch (error) {
        console.error('Error fetching VMs:', error);
        virtualMachines = [];
    }
}

function populateAppGrid() {
    const appGrid = document.getElementById('app-grid');
    if (!appGrid) return;
    
    appGrid.innerHTML = '';
    
    if (appStoreData.length === 0) {
        appGrid.innerHTML = '<div class="no-apps">No applications available</div>';
        return;
    }
    
    appStoreData.forEach(app => {
        const appCard = createAppCard(app);
        appGrid.appendChild(appCard);
    });
}

function populateVMDropdown() {
    const vmDropdown = document.getElementById('target-vm');
    if (!vmDropdown) return;
    
    vmDropdown.innerHTML = '<option>Select Virtual Machine...</option>';
    
    virtualMachines.forEach(vm => {
        const option = document.createElement('option');
        option.value = vm.id;
        option.textContent = `${vm.name} (${vm.os}) - ${vm.region}`;
        vmDropdown.appendChild(option);
    });
}

function createAppCard(app) {
    const card = document.createElement('div');
    card.className = 'app-card';
    
    card.innerHTML = `
        <div class="app-icon">
            <i class="${app.icon}"></i>
        </div>
        <h4>${app.name}</h4>
        <p>${app.description}</p>
        <div class="app-meta">
            <span class="publisher"><i class="fas fa-building"></i> ${app.publisher}</span>
            <span class="price">${app.price}</span>
        </div>
        <button class="add-btn" onclick="deployToVM('${app.name}', '${app.id}')">
            <i class="fas fa-download"></i> Deploy to VM
        </button>
    `;
    return card;
}

function setupEventListeners() {
    // Search functionality
    const searchInput = document.querySelector('.app-search');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
    }
    
    // Category dropdown
    const categoryFilter = document.querySelector('.category-filter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', function() {
            const category = this.value;
            if (category === 'All Categories') {
                populateAppGrid();
            } else {
                filterByCategory(category.toLowerCase());
            }
        });
    }
    
    // VM refresh button
    const refreshBtn = document.querySelector('.refresh-vm-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadVirtualMachines);
    }
}

function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    const filteredApps = appStoreData.filter(app => 
        app.name.toLowerCase().includes(searchTerm) ||
        app.description.toLowerCase().includes(searchTerm) ||
        app.category.toLowerCase().includes(searchTerm) ||
        app.publisher.toLowerCase().includes(searchTerm)
    );
    
    displayFilteredApps(filteredApps);
}

function filterByCategory(category) {
    const filteredApps = appStoreData.filter(app => app.category === category);
    displayFilteredApps(filteredApps);
}

function displayFilteredApps(apps) {
    const appGrid = document.getElementById('app-grid');
    if (!appGrid) return;
    
    appGrid.innerHTML = '';
    
    if (apps.length === 0) {
        appGrid.innerHTML = '<div class="no-apps">No applications found</div>';
        return;
    }
    
    apps.forEach(app => {
        const appCard = createAppCard(app);
        appGrid.appendChild(appCard);
    });
}

async function deployToVM(appName, appId) {
    const selectedVM = document.getElementById('target-vm').value;
    
    if (!selectedVM || selectedVM === 'Select Virtual Machine...') {
        alert('Please select a target VM first.');
        return;
    }
    
    const deployBtn = event.target;
    const originalText = deployBtn.innerHTML;
    
    deployBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deploying...';
    deployBtn.disabled = true;
    
    try {
        const response = await fetch(`${API_BASE_URL}/deploy`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                appId: appId,
                vmId: selectedVM,
                appName: appName
            })
        });
        
        if (!response.ok) throw new Error('Deployment failed');
        
        const result = await response.json();
        alert(`Successfully deployed ${appName} to ${selectedVM}`);
        deployBtn.innerHTML = '<i class="fas fa-check"></i> Deployed';
        deployBtn.style.backgroundColor = '#27ae60';
        
        setTimeout(() => {
            deployBtn.innerHTML = originalText;
            deployBtn.disabled = false;
            deployBtn.style.backgroundColor = '';
        }, 2000);
        
    } catch (error) {
        console.error('Deployment error:', error);
        alert('Deployment failed. Please try again.');
        deployBtn.innerHTML = originalText;
        deployBtn.disabled = false;
    }
}





async function loadVirtualMachines() {
    const refreshBtn = document.querySelector('.refresh-vm-btn');
    const originalIcon = refreshBtn.innerHTML;
    
    refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    
    try {
        await fetchVirtualMachines();
    } catch (error) {
        console.error('Failed to refresh VMs:', error);
    } finally {
        refreshBtn.innerHTML = originalIcon;
    }
}

function showLoadingState() {
    const appGrid = document.getElementById('app-grid');
    if (appGrid) {
        appGrid.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading applications...</div>';
    }
}

function hideLoadingState() {
    // Loading state will be replaced by actual content
}

function showErrorState() {
    const appGrid = document.getElementById('app-grid');
    if (appGrid) {
        appGrid.innerHTML = '<div class="error">Failed to load applications. Please try again later.</div>';
    }
}

// Navigation functionality (if needed for single-page app)
function showView(viewId) {
    const views = document.querySelectorAll('.view');
    views.forEach(view => view.classList.remove('active'));
    
    const targetView = document.getElementById(viewId);
    if (targetView) {
        targetView.classList.add('active');
    }
}