import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cloudops_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, (error) => {
  const path = error.config?.url || '';
  if (error.response?.status === 401 && !/^\/auth\/(login|register)(?:\?|$)/.test(path)) {
    localStorage.removeItem('cloudops_token');
    window.dispatchEvent(new Event('cloudops-session-expired'));
  }
  return Promise.reject(error);
});
export const errorMessage = (error) => error.response?.data?.errors?.map((item) => item.message).join('. ') || error.response?.data?.message || (error.response ? 'Something went wrong. Please try again.' : 'Unable to reach the server. Please check your connection.');
export default api;
