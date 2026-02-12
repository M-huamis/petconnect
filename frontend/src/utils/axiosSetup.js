import axios from 'axios';

// In development with Vite proxy, use relative URLs (no baseURL)
// In production or when VITE_BACKEND_URL is set, use absolute URL
// `import.meta.env.VITE_BACKEND_URL` works in Vite; use proxy in dev if not set.
const backendUrl = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_BACKEND_URL)
  ? import.meta.env.VITE_BACKEND_URL
  : null; // null = use relative URLs with proxy

// Only set baseURL if explicitly provided (production or custom backend)
if (backendUrl) {
  axios.defaults.baseURL = backendUrl;
}

// Set auth header from localStorage if present
const token = localStorage.getItem('token');
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

// Basic response interceptor to handle auth errors uniformly
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      // Unauthenticated → clear auth and redirect to login (avoid loop on login/register pages)
      localStorage.removeItem('token');
      localStorage.removeItem('user');

      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
    if (status === 403) {
      // Forbidden → redirect away from restricted action
      console.warn('Access denied: insufficient permissions');
      window.location.href = '/dashboard';
      return Promise.reject(error);
    }
    return Promise.reject(error);
  }
);

export {};

