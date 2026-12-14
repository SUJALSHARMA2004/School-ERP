import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('school_erp_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const activeBranchId = localStorage.getItem('school_erp_active_branch');
    if (activeBranchId && activeBranchId !== 'all' && activeBranchId !== 'main' && activeBranchId !== 'gurugram') {
      config.headers['x-branch-id'] = activeBranchId;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle auth expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Avoid infinite redirect loops if we are already on login
      if (window.location.pathname !== '/login') {
        localStorage.removeItem('school_erp_token');
        localStorage.removeItem('school_erp_user');
        localStorage.removeItem('school_erp_root_token');
        localStorage.removeItem('school_erp_active_branch');
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
