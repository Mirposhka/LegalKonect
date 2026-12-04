import axios from 'axios';
import { cacheService } from './cacheService';
import { API_BASE_URL } from '../config/api.config';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000,
  maxRedirects: 5,
});

const buildCacheKey = (url: string, params?: Record<string, any>) => {
  if (!params || Object.keys(params).length === 0) return url;
  const query = new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => [k, String(v)])
  ).toString();
  return query ? `${url}?${query}` : url;
};

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    const url = response.config.url || '';
    // Skip caching cache-busted polling URLs to prevent unbounded cache growth
    const isCacheBusted = url.includes('t=') || url.includes('_t=') || url.includes('fresh=1');
    if (response.config.method === 'get' && url && !isCacheBusted) {
      const cacheKey = buildCacheKey(url, response.config.params);
      cacheService.set(cacheKey, response.data, 2 * 60 * 1000);
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export const cachedGet = async <T = any>(url: string, ttl?: number): Promise<T> => {
  const cached = cacheService.get<T>(url);
  if (cached) {
    return Promise.resolve(cached);
  }
  const response = await api.get<T>(url);
  cacheService.set(url, response.data, ttl);
  return response.data;
};

export const invalidateCache = (pattern: string) => {
  cacheService.invalidatePattern(pattern);
};

export const clearCache = () => {
  cacheService.clear();
};

export const authAPI = {
  register: (userData: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    phone?: string;
  }) => api.post('/auth/register', userData),

  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials),

  logout: () => api.post('/auth/logout'),

  getProfile: () => api.get('/auth/profile'),

  uploadProfilePicture: (file: File) => {
    const formData = new FormData();
    formData.append('profile_picture', file);
    return api.post('/auth/profile-picture', formData, {
      headers: { 'Content-Type': undefined },
      transformRequest: [(data) => data],
    });
  },

  deleteProfilePicture: () => api.delete('/auth/profile-picture'),
};

export default api;
