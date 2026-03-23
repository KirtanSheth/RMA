import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

// Mock interceptor to automatically add token (for dev purposes without full login flow)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
