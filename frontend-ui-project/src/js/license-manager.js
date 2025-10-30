// License Manager - Working Version
document.addEventListener('DOMContentLoaded', function() {
    initializeLicenseManager();
});

async function initializeLicenseManager() {
    try {
        await checkAccountStatus();
        await fetchLicenseRequirements();
        await fetchActiveSubscriptions();
        await fetchLicenseHistory();
        
        populateRequirements();
        populateSubscriptions();
        populateLicenseHistory();
        setupEventListeners();
        
    } catch (error) {
        console.error('Failed to initialize license manager:', error);
    }
}

async function checkAccountStatus() {
    try {
        const response = await fetch('/api/account-status');
        if (response.ok) {
            const data = await response.json();
            updateAccountStatusUI(data);
        } else {
            updateAccountStatusUI({ connected: false });
        }
    } catch (error) {
        console.error('Error checking account status:', error);
        updateAccountStatusUI({ connected: false });
    }
}

function updateAccountStatusUI(data) {
    const statusElement = document.getElementById('connection-status');
    if (!statusElement) return;
    
    if (data.connected) {
        statusElement.className = 'connection-status connected';
        statusElement.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>Connected</span>
        `;
    } else {
        statusElement.className = 'connection-status disconnected';
        statusElement.innerHTML = `
            <i class="fas fa-times-circle"></i>
            <span>Not Connected</span>
        `;
    }
}

async function fetchLicenseRequirements() {
    try {
        const response = await fetch('/api/license-requirements');
        if (response.ok) {
            window.licenseRequirements = await response.json();
        } else {
            window.licenseRequirements = [];
        }
    } catch (error) {
        console.error('Error fetching license requirements:', error);
        window.licenseRequirements = [];
    }
}

async function fetchActiveSubscriptions() {
    try {
        const response = await fetch('/api/subscriptions');
        if (response.ok) {
            window.activeSubscriptions = await response.json();
        } else {
            window.activeSubscriptions = [];
        }
    } catch (error) {
        console.error('Error fetching subscriptions:', error);
        window.activeSubscriptions = [];
    }
}

async function fetchLicenseHistory() {
    try {
        const response = await fetch('/api/license-history');
        if (response.ok) {
            window.licenseHistory = await response.json();
        } else {
            window.licenseHistory = [];
        }
    } catch (error) {
        console.error('Error fetching license history:', error);
        window.licenseHistory = [];
    }
}

function populateRequirements() {
    const requirementsList = document.getElementById('requirements-list');
    if (!requirementsList) return;
    
    const requirements = window.licenseRequirements || [];
    
    if (requirements.length === 0) {
        requirementsList.innerHTML = '<div class="no-requirements">No pending license requirements</div>';
        return;
    }
    
    requirementsList.innerHTML = requirements.map(req => `
        <div class="requirement-item">
            <div class="requirement-info">
                <h4>${req.software}</h4>
                <p>Required for VM: ${req.vmName} | License Type: ${req.licenseType}</p>
            </div>
            <button class="license-action-btn" onclick="handleLicenseRequirement('${req.id}', '${req.software}')">
                Activate License
            </button>
        </div>
    `).join('');
}

function populateSubscriptions() {
    const subscriptionsGrid = document.getElementById('subscriptions-grid');
    if (!subscriptionsGrid) return;
    
    const subscriptions = window.activeSubscriptions || [];
    
    if (subscriptions.length === 0) {
        subscriptionsGrid.innerHTML = '<div class="no-subscriptions">No active subscriptions</div>';
        return;
    }
    
    subscriptionsGrid.innerHTML = subscriptions.map(sub => `
        <div class="subscription-card">
            <div class="subscription-header">
                <div class="subscription-name">${sub.name}</div>
                <div class="subscription-status ${sub.status}">${sub.status}</div>
            </div>
            <div class="subscription-details">
                <div>Plan: ${sub.plan}</div>
                <div>Expires: ${new Date(sub.expiryDate).toLocaleDateString()}</div>
                <div>Licenses Used: ${sub.usedLicenses}/${sub.totalLicenses}</div>
            </div>
        </div>
    `).join('');
}

function populateLicenseHistory() {
    const historyBody = document.getElementById('license-history-body');
    if (!historyBody) return;
    
    const history = window.licenseHistory || [];
    
    if (history.length === 0) {
        historyBody.innerHTML = '<tr><td colspan="5">No license activity</td></tr>';
        return;
    }
    
    historyBody.innerHTML = history.map(entry => `
        <tr>
            <td>${entry.software}</td>
            <td><span class="action-badge ${entry.action}">${entry.action}</span></td>
            <td>${entry.vmName}</td>
            <td>${entry.status}</td>
            <td>${new Date(entry.date).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

async function handleLicenseRequirement(requirementId, softwareName) {
    try {
        const response = await fetch('/api/activate-license', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ requirementId, software: softwareName })
        });
        
        if (response.ok) {
            alert(`License activated successfully for ${softwareName}`);
            await fetchLicenseRequirements();
            await fetchLicenseHistory();
            populateRequirements();
            populateLicenseHistory();
        } else {
            alert('Failed to activate license');
        }
    } catch (error) {
        console.error('License activation error:', error);
        alert('Failed to activate license');
    }
}

async function connectAccount() {
    alert('Account connection feature coming soon!');
}

function setupEventListeners() {
    const connectBtn = document.querySelector('.connect-account-btn');
    if (connectBtn) {
        connectBtn.addEventListener('click', connectAccount);
    }
    
    const manageBtn = document.querySelector('.manage-subscriptions-btn');
    if (manageBtn) {
        manageBtn.addEventListener('click', function() {
            alert('Subscription management coming soon!');
        });
    }
}