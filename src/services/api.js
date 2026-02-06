import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Admin API calls
export const adminAPI = {
  // Auth
  login: (credentials) => api.post('/admin/login', credentials),

  // Restaurants
  getRestaurants: () => api.get('/admin/restaurants'),
  createRestaurant: (data) => api.post('/admin/restaurants', data),
  updateSubscription: (id, data) => api.put(`/admin/restaurants/${id}/subscription`, data),
  deleteRestaurant: (id) => api.delete(`/admin/restaurants/${id}`),
};

export default api;