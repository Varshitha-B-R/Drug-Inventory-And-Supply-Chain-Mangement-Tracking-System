// API Client for Drug Inventory and Supply Chain Management
class DrugInventoryAPI {
  constructor(baseURL = null) {
    // Auto-detect base URL based on current origin
    if (baseURL) {
      this.baseURL = baseURL;
    } else {
      // If accessed via file://, use localhost:5000
      // If accessed via http://, use the same origin
      if (window.location.protocol === 'file:' || window.location.origin === 'null' || !window.location.origin) {
        this.baseURL = 'http://localhost:5000/api';
      } else {
        this.baseURL = `${window.location.origin}/api`;
      }
    }
    this.token = localStorage.getItem('authToken');
  }

  // Set authentication token
  setToken(token) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  // Clear authentication token
  clearToken() {
    this.token = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
  }

  // Get headers for API requests
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    
    return headers;
  }

  // Generic API request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      // Clone response to read it as text if JSON parsing fails
      const responseClone = response.clone();
      
      // Try to parse JSON first
      let data;
      try {
        data = await response.json();
      } catch (jsonError) {
        // If JSON parsing fails, try to read as text
        const text = await responseClone.text();
        if (!response.ok) {
          throw new Error(text || `HTTP error! status: ${response.status}`);
        }
        throw new Error('Invalid JSON response from server');
      }

      if (!response.ok) {
        // Use detailed error message from backend
        const errorMessage = data.error || data.message || `HTTP error! status: ${response.status}`;
        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (error) {
      console.error('API Request Error:', error);
      // Provide more user-friendly error messages
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Unable to connect to server. Please check if the backend server is running.');
      }
      throw error;
    }
  }

  // Authentication APIs
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(email, password) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.token) {
      this.setToken(response.token);
      localStorage.setItem('userRole', response.role);
    }

    return response;
  }

  async logout() {
    this.clearToken();
  }

  async verifyEmail(email, code) {
    return this.request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
  }

  async resendVerificationCode(email) {
    return this.request('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  // Drug Management APIs
  async getDrugs() {
    return this.request('/drugs');
  }

  async addDrug(drugData) {
    return this.request('/drugs/add', {
      method: 'POST',
      body: JSON.stringify(drugData),
    });
  }

  async updateDrug(drugId, drugData) {
    return this.request(`/drugs/${drugId}`, {
      method: 'PUT',
      body: JSON.stringify(drugData),
    });
  }

  async deleteDrug(drugId) {
    return this.request(`/drugs/${drugId}`, {
      method: 'DELETE',
    });
  }

  async purchaseDrug(drugId, quantity) {
    return this.request(`/drugs/purchase/${drugId}`, {
      method: 'POST',
      body: JSON.stringify({ quantity }),
    });
  }

  async getStockAlerts() {
    return this.request('/drugs/alerts');
  }

  // Drug Request APIs
  async requestDrug(drugId, quantity, priority = "medium", notes = "") {
    return this.request(`/drugs/request/${drugId}`, {
      method: 'POST',
      body: JSON.stringify({ quantity, priority, notes }),
    });
  }

  async getDrugRequests(status = null) {
    const endpoint = status ? `/drugs/requests?status=${status}` : '/drugs/requests';
    return this.request(endpoint);
  }

  async getMyRequests() {
    return this.request('/drugs/my-requests');
  }

  async approveRequest(requestId, action) {
    return this.request(`/drugs/requests/${requestId}/approve`, {
      method: 'PUT',
      body: JSON.stringify({ action }),
    });
  }

  // Vendor Drugs API (Admin only)
  async getVendorDrugs() {
    return this.request('/drugs/vendor-drugs');
  }

  // Utility methods
  isAuthenticated() {
    return !!this.token;
  }

  getUserRole() {
    return localStorage.getItem('userRole');
  }

  getUserEmail() {
    return localStorage.getItem('userEmail');
  }

  // Check if token is valid by making a test request
  async validateToken() {
    try {
      await this.getDrugs();
      return true;
    } catch (error) {
      this.clearToken();
      return false;
    }
  }
}

// Create a global instance
window.drugInventoryAPI = new DrugInventoryAPI();

// Helper functions for easy access
window.loginUser = async (email, password) => {
  try {
    const response = await window.drugInventoryAPI.login(email, password);
    localStorage.setItem('userEmail', email);
    return response;
  } catch (error) {
    throw error;
  }
};

window.registerUser = async (userData) => {
  try {
    const response = await window.drugInventoryAPI.register(userData);
    return response;
  } catch (error) {
    throw error;
  }
};

window.logoutUser = () => {
  window.drugInventoryAPI.logout();
};

window.getUserRole = () => {
  return window.drugInventoryAPI.getUserRole();
};

window.isUserAuthenticated = () => {
  return window.drugInventoryAPI.isAuthenticated();
};
