// API Configuration

const isProduction =
  window.location.hostname.includes('legalkonect.site') ||
  window.location.hostname.includes('vercel.app');

const getBaseUrl = () => {
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL.replace(/\/api\/?$/, '').replace(/\/$/, '');
  }

  if (!isProduction) {
    return 'http://localhost:8000';
  }

  const hostname = window.location.hostname;
  if (hostname === 'legalkonect.site' || hostname === 'www.legalkonect.site') {
    return 'https://api.legalkonect.site';
  }

  return 'https://legalkonect.onrender.com';
};

const BASE_URL = getBaseUrl();
const API_BASE_URL = `${BASE_URL}/api`;

const STORAGE_URL = isProduction
  ? BASE_URL
  : (process.env.REACT_APP_STORAGE_URL || 'http://localhost:8000').replace(/\/$/, '');

/**
 * Resolve any backend storage path or absolute URL into a loadable image/file URL.
 */
export const resolveStorageUrl = (path?: string | null): string | null => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const clean = path.replace(/^\/+/, '');
  if (clean.startsWith('api/storage/') || clean.startsWith('storage/')) {
    return `${STORAGE_URL}/${clean}`;
  }
  return `${STORAGE_URL}/api/storage/${clean}`;
};

export { API_BASE_URL, STORAGE_URL };

export default {
  apiUrl: API_BASE_URL,
  storageUrl: STORAGE_URL,
};
