// Dashboard Integration Script for Drug Inventory Management
// This script provides API integration for all dashboard pages

class DashboardManager {
    constructor() {
        this.api = window.drugInventoryAPI;
        this.userRole = localStorage.getItem('userRole');
        this.userEmail = localStorage.getItem('userEmail');
    }

    // Initialize dashboard with authentication check
    async init() {
        // Check if user has token or role in localStorage
        const token = localStorage.getItem('authToken');
        const role = localStorage.getItem('userRole');
        
        // If no token and no role, redirect to login
        if (!token && !role) {
            console.log('No authentication found in localStorage');
            this.redirectToLogin();
            return;
        }

        // Try to validate token, but don't redirect if it fails (might be network issue)
        // Only validate if token exists
        if (token) {
            try {
                const isValid = await this.api.validateToken();
                if (!isValid) {
                    console.warn('Token validation failed, but allowing access with role check');
                    // Don't redirect immediately - let user stay if they have a role
                    if (!role) {
                        this.redirectToLogin();
                        return;
                    }
                }
            } catch (error) {
                console.warn('Error validating token:', error);
                // Don't redirect on validation error - might be network issue
                // User can still access if they have role
                if (!role) {
                    this.redirectToLogin();
                    return;
                }
            }
        }

        // Display user info
        this.displayUserInfo();
        
        // Load dashboard data based on role
        await this.loadDashboardData();
    }

    // Display user information
    displayUserInfo() {
        const emailDisplay = document.getElementById('emailDisplay');
        if (emailDisplay && this.userEmail) {
            emailDisplay.textContent = `${this.userEmail} (${this.userRole})`;
        }
    }

    // Load dashboard data based on user role
    async loadDashboardData() {
        try {
            switch (this.userRole?.toLowerCase()) {
                case 'admin':
                    await this.loadAdminDashboard();
                    break;
                case 'hospital':
                    await this.loadHospitalDashboard();
                    break;
                case 'vendor':
                    await this.loadVendorDashboard();
                    break;
                default:
                    console.warn('Unknown user role:', this.userRole);
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    // Load admin dashboard data
    async loadAdminDashboard() {
        try {
            // Load drugs and alerts
            const [drugs, alerts] = await Promise.all([
                this.api.getDrugs(),
                this.api.getStockAlerts()
            ]);

            // Update drug count
            this.updateElementContent('drugCount', drugs.length);
            
            // Update alerts
            this.updateAlerts(alerts);

        } catch (error) {
            console.error('Error loading admin dashboard:', error);
        }
    }

    // Load hospital dashboard data
    async loadHospitalDashboard() {
        try {
            // Load drugs and alerts for hospital view
            const [drugs, alerts] = await Promise.all([
                this.api.getDrugs(),
                this.api.getStockAlerts()
            ]);

            // Filter drugs for hospital view (available drugs)
            const availableDrugs = drugs.filter(drug => drug.quantity > 0);
            
            // Update counts
            this.updateElementContent('availableDrugsCount', availableDrugs.length);
            this.updateAlerts(alerts);

        } catch (error) {
            console.error('Error loading hospital dashboard:', error);
        }
    }

    // Load vendor dashboard data
    async loadVendorDashboard() {
        try {
            // Load drugs managed by vendor
            const drugs = await this.api.getDrugs();
            
            // Filter drugs created by current vendor (if needed)
            this.updateElementContent('managedDrugsCount', drugs.length);

        } catch (error) {
            console.error('Error loading vendor dashboard:', error);
        }
    }

    // Update element content by ID
    updateElementContent(elementId, content) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = content;
        }
    }

    // Update alerts display
    updateAlerts(alerts) {
        const lowStockCount = alerts.lowStock?.length || 0;
        const expiredCount = alerts.expired?.length || 0;
        
        this.updateElementContent('lowStockAlerts', lowStockCount);
        this.updateElementContent('expiredAlerts', expiredCount);

        // Show alert notifications if any
        if (lowStockCount > 0 || expiredCount > 0) {
            this.showAlertNotification(lowStockCount, expiredCount);
        }
    }

    // Show alert notification
    showAlertNotification(lowStockCount, expiredCount) {
        let message = '';
        if (lowStockCount > 0) {
            message += `${lowStockCount} drugs have low stock. `;
        }
        if (expiredCount > 0) {
            message += `${expiredCount} drugs have expired.`;
        }

        if (message) {
            // Create notification element
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #ff6b6b;
                color: white;
                padding: 15px;
                border-radius: 5px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.2);
                z-index: 1000;
                max-width: 300px;
            `;
            notification.innerHTML = `
                <strong>Stock Alert!</strong><br>
                ${message}
                <button onclick="this.parentElement.remove()" style="float: right; background: none; border: none; color: white; cursor: pointer;">×</button>
            `;
            
            document.body.appendChild(notification);

            // Auto-remove after 10 seconds
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 10000);
        }
    }

    // Add drug function for admin/vendor
    async addDrug(drugData) {
        try {
            const response = await this.api.addDrug(drugData);
            alert('Drug added successfully!');
            await this.loadDashboardData(); // Refresh data
            return response;
        } catch (error) {
            alert(`Error adding drug: ${error.message}`);
            throw error;
        }
    }

    // Purchase drug function for hospital (now creates a request)
    async purchaseDrug(drugId, quantity, priority = "medium", notes = "") {
        try {
            // Use requestDrug instead of purchaseDrug for consistency
            const response = await this.api.requestDrug(drugId, quantity, priority, notes);
            alert('Drug request submitted successfully! Admin will review and approve it.');
            await this.loadDashboardData(); // Refresh data
            return response;
        } catch (error) {
            alert(`Error requesting drug: ${error.message}`);
            throw error;
        }
    }

    // Logout function
    logout() {
        this.api.logout();
        this.redirectToLogin();
    }

    // Redirect to login page
    redirectToLogin() {
        alert('Please login to access this page');
        window.location.href = 'index.html';
    }

    // Get drugs for display in tables
    async getDrugsForTable() {
        try {
            const drugs = await this.api.getDrugs();
            return drugs;
        } catch (error) {
            console.error('Error fetching drugs:', error);
            return [];
        }
    }

    // Format date for display
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString();
    }

    // Check if drug is expiring soon (within 30 days)
    isExpiringSoon(expiryDate) {
        const expiry = new Date(expiryDate);
        const today = new Date();
        const thirtyDaysFromNow = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));
        return expiry <= thirtyDaysFromNow && expiry > today;
    }

    // Check if drug is low stock
    isLowStock(quantity, minLevel = 10) {
        return quantity <= minLevel;
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.dashboardManager = new DashboardManager();
    window.dashboardManager.init();
});

// Global helper functions for easy access
window.addDrug = async function(name, batchNumber, expiryDate, quantity) {
    const drugData = {
        name,
        batchNumber,
        expiryDate,
        quantity
    };
    return await window.dashboardManager.addDrug(drugData);
};

window.purchaseDrug = async function(drugId, quantity) {
    return await window.dashboardManager.purchaseDrug(drugId, quantity);
};

window.logout = function() {
    window.dashboardManager.logout();
};

window.loadDrugsTable = async function(tableId) {
    try {
        const drugs = await window.dashboardManager.getDrugsForTable();
        const table = document.getElementById(tableId);
        
        if (!table) return;

        // Clear existing rows
        const tbody = table.querySelector('tbody');
        if (tbody) {
            tbody.innerHTML = '';
        }

        // Add drug rows
        drugs.forEach(drug => {
            const row = document.createElement('tr');
            
            // Check for alerts
            const isLowStock = window.dashboardManager.isLowStock(drug.quantity);
            const isExpiringSoon = window.dashboardManager.isExpiringSoon(drug.expiryDate);
            const rowClass = isLowStock || isExpiringSoon ? 'alert-row' : '';
            
            row.className = rowClass;
            row.innerHTML = `
                <td>${drug.name}</td>
                <td>${drug.batchNumber}</td>
                <td>${drug.quantity}</td>
                <td>${window.dashboardManager.formatDate(drug.expiryDate)}</td>
                <td>
                    ${isLowStock ? '<span class="alert-badge low-stock">Low Stock</span>' : ''}
                    ${isExpiringSoon ? '<span class="alert-badge expiring">Expiring Soon</span>' : ''}
                </td>
            `;
            
            if (tbody) {
                tbody.appendChild(row);
            }
        });

    } catch (error) {
        console.error('Error loading drugs table:', error);
    }
};
