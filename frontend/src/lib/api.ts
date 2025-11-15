import axios from 'axios';
import Cookies from 'js-cookie';
import API_CONFIG from '../config/api';

// Force the correct backend URL
const API_BASE_URL = 'https://nagarbandhu-production.up.railway.app/api';

console.log('🔧 API Configuration DEBUG:', {
  NODE_ENV: process.env.NODE_ENV,
  HARDCODED_URL: API_BASE_URL,
  CONFIG_URL: API_CONFIG.BASE_URL,
  ENV_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL,
  USING_URL: API_BASE_URL
});

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_data');
      if (typeof window !== 'undefined') {
        window.location.href = '/auth';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email: string, password: string) => {
    console.log('🔐 Attempting login with:', {
      email,
      fullURL: `${API_BASE_URL}/auth/login`,
      baseURL: API_BASE_URL
    });
    return api.post('/auth/login', { email, password });
  },
    
  register: (userData: any) =>
    api.post('/auth/register', userData),
    
  getProfile: () =>
    api.get('/users/profile'),
    
  updateProfile: (userData: any) =>
    api.put('/users/profile', userData),
    
  getStats: () =>
    api.get('/users/stats'),
};

// Issues API
export const issuesAPI = {
  getAll: (params?: any) =>
    api.get('/issues', { params }),
    
  getMyIssues: () =>
    api.get('/issues/my-issues'),
    
  getById: (id: string) =>
    api.get(`/issues/${id}`),
    
  create: (issueData: FormData) =>
    api.post('/issues', issueData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
    
  updateStatus: (id: string, status: string, assigned_to?: string, resolution_notes?: string) =>
    api.put(`/issues/${id}/status`, { status, assigned_to, resolution_notes }),
    
  update: (id: string, issueData: any) =>
    api.put(`/issues/${id}`, issueData),
    
  delete: (id: string) =>
    api.delete(`/issues/${id}`),
};

// Authority API
export const authorityAPI = {
  getDashboard: () =>
    api.get('/authority/dashboard'),
    
  getMapData: (params?: any) =>
    api.get('/authority/map-data', { params }),
    
  assignIssue: (id: string, assignedTo: string, notes?: string) =>
    api.patch(`/authority/issues/${id}/assign`, { assignedTo, notes }),
    
  getMetrics: (period?: string) =>
    api.get('/authority/metrics', { params: { period } }),
    
  uploadResolutionImages: (issueId: string, images: FormData) =>
    api.post(`/upload/resolution-images/${issueId}`, images, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

export default api;
