import axios from 'axios';

// API base URL - use env in production
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Session-ending auth codes from API (do not treat every 401 as logout)
const SESSION_END_CODES = new Set(['TOKEN_INVALID', 'USER_NOT_FOUND', 'NO_TOKEN']);

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const code = error.response?.data?.code;

    // DB warming up / reconnect — never wipe the JWT or hard-redirect
    if (status === 503) {
      return Promise.reject(error);
    }

    if (status === 401) {
      const isAuthSubmit =
        url.includes('/api/auth/login') ||
        url.includes('/api/auth/signup') ||
        url.includes('auth/login') ||
        url.includes('auth/signup');

      if (isAuthSubmit) {
        return Promise.reject(error);
      }

      const shouldLogout = SESSION_END_CODES.has(code);

      if (shouldLogout) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
