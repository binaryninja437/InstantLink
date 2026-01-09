import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    // Get token from zustand store (persisted in localStorage)
    const authData = localStorage.getItem('instantlink-auth');
    if (authData) {
      try {
        const { state } = JSON.parse(authData);
        if (state?.accessToken) {
          config.headers.Authorization = `Bearer ${state.accessToken}`;
        }
      } catch (e) {
        console.error('Error parsing auth data:', e);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retrying, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const response = await axios.post('/api/auth/refresh', {}, {
          withCredentials: true
        });
        
        const { accessToken } = response.data.data;
        
        // Update stored token
        const authData = localStorage.getItem('instantlink-auth');
        if (authData) {
          const parsed = JSON.parse(authData);
          parsed.state.accessToken = accessToken;
          localStorage.setItem('instantlink-auth', JSON.stringify(parsed));
        }
        
        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear auth and redirect to login
        localStorage.removeItem('instantlink-auth');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // Format error message
    const message = error.response?.data?.error || 
                    error.response?.data?.message || 
                    error.message || 
                    'An error occurred';
    
    error.message = message;
    return Promise.reject(error);
  }
);

export default api;

// Convenience methods
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  getInstagramAuthUrl: () => api.get('/auth/instagram'),
  disconnectInstagram: (accountId) => api.delete(`/auth/instagram/${accountId}`)
};

export const instagramAPI = {
  getAccounts: () => api.get('/instagram/accounts'),
  getAccount: (id) => api.get(`/instagram/accounts/${id}`),
  syncAccount: (id) => api.post(`/instagram/accounts/${id}/sync`),
  getPosts: (accountId, params) => api.get(`/instagram/accounts/${accountId}/posts`, { params })
};

export const automationAPI = {
  getAll: (params) => api.get('/automations', { params }),
  getOne: (id) => api.get(`/automations/${id}`),
  create: (data) => api.post('/automations', data),
  update: (id, data) => api.put(`/automations/${id}`, data),
  delete: (id) => api.delete(`/automations/${id}`),
  toggle: (id) => api.post(`/automations/${id}/toggle`),
  getStats: (id, params) => api.get(`/automations/${id}/stats`, { params })
};

export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/profile', data),
  changePassword: (data) => api.put('/user/password', data),
  getUsage: () => api.get('/user/usage'),
  getLimits: () => api.get('/user/limits'),
  deleteAccount: (data) => api.delete('/user/account', { data })
};

export const analyticsAPI = {
  getDashboard: (params) => api.get('/analytics/dashboard', { params }),
  getDmStats: (params) => api.get('/analytics/dms', { params }),
  getContactStats: (params) => api.get('/analytics/contacts', { params }),
  getAutomationStats: (params) => api.get('/analytics/automations', { params }),
  exportData: (params) => api.get('/analytics/export', { params, responseType: 'blob' })
};
