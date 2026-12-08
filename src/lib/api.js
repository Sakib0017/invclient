import axios from 'axios';

export const TOKEN_KEY = 'ict_inventory_token';

const configuredBase = import.meta.env.VITE_API_URL || '/api';
const baseURL = configuredBase.replace(/\/+$/, '') || '/api';

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  // Helpful when a client deployment is missing its environment variable.
  // The app still calls the same origin at /api.
  console.warn(
    '[api] VITE_API_URL is not set. Requests will go to the same origin at /api. ' +
      'Set VITE_API_URL to your deployed API URL (including /api) and redeploy.'
  );
}

const api = axios.create({
  baseURL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = String(error.config?.url || '').includes('/auth/login');
    if (error.response?.status === 401 && !isLogin) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  }
);

export function apiError(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export default api;
