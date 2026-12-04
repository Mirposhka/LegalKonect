import axios from 'axios';
import { API_BASE_URL } from '../config/api.config';
import { cacheService } from './cacheService';

const API_URL = API_BASE_URL.endsWith('/api')
  ? API_BASE_URL.replace(/\/api$/, '/api/admin')
  : `${API_BASE_URL}/api/admin`;

const adminApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

const buildKey = (url: string, params?: Record<string, any>) => {
  if (!params || Object.keys(params).length === 0) return url;
  const query = new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => [k, String(v)])
  ).toString();
  return query ? `${url}?${query}` : url;
};

export const getAdminToken = (): string | null =>
  sessionStorage.getItem('admin_token') || localStorage.getItem('token');

adminApi.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const cache: Record<string, { data: any; timestamp: number }> = {};
const CACHE_DURATION = 30000;

adminApi.interceptors.request.use((config) => {
  const url = config.url || '';
  const isCacheBusted = url.includes('_t=') || url.includes('t=');
  if (config.method === 'get' && url && !isCacheBusted) {
    const cacheKey = buildKey(url, config.params);
    const cached = cache[cacheKey];
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return Promise.reject({
        config,
        response: { data: cached.data, status: 200 },
        cached: true,
      });
    }
  }
  return config;
});

adminApi.interceptors.response.use(
  (response) => {
    const url = response.config.url || '';
    const isCacheBusted = url.includes('_t=') || url.includes('t=');
    if (response.config.method === 'get' && url && !isCacheBusted) {
      const cacheKey = buildKey(url, response.config.params);
      cache[cacheKey] = {
        data: response.data,
        timestamp: Date.now(),
      };
    }
    return response;
  },
  (error) => {
    if (error.cached) {
      return Promise.resolve(error.response);
    }
    return Promise.reject(error);
  }
);

export const clearAdminCache = () => {
  Object.keys(cache).forEach((key) => delete cache[key]);
};

export const adminAuthService = {
  login: async (email: string, password: string) => {
    const response = await adminApi.post('/login', { email, password });
    if (response.data.token) {
      sessionStorage.setItem('admin_token', response.data.token);
      sessionStorage.setItem('admin', JSON.stringify(response.data.admin));
    }
    return response.data;
  },

  logout: async () => {
    try {
      await adminApi.post('/logout');
    } catch {
      // Ignore network/401 errors during logout cleanup
    }
    sessionStorage.removeItem('admin_token');
    sessionStorage.removeItem('admin');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    clearAdminCache();
    cacheService.clear();
  },

  me: async () => {
    const response = await adminApi.get('/me');
    return response.data.admin;
  },
};

export const adminManagementService = {
  getAdmins: async () => {
    const response = await adminApi.get('/admins');
    return response.data;
  },

  getStats: async () => {
    const response = await adminApi.get('/admins/stats');
    return response.data;
  },

  createAdmin: async (adminData: {
    name: string;
    email: string;
    password: string;
    role: 'admin' | 'super_admin';
  }) => {
    const response = await adminApi.post('/admins', adminData);
    clearAdminCache();
    return response.data;
  },

  updateAdmin: async (
    id: number,
    adminData: {
      name?: string;
      email?: string;
      password?: string;
      role?: 'admin' | 'super_admin';
      status?: 'active' | 'suspended';
    }
  ) => {
    const response = await adminApi.put(`/admins/${id}`, adminData);
    clearAdminCache();
    return response.data;
  },

  deleteAdmin: async (id: number) => {
    const response = await adminApi.delete(`/admins/${id}`);
    clearAdminCache();
    return response.data;
  },
};

export default adminApi;
