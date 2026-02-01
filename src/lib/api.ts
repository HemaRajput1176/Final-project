import axios, { AxiosInstance } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (email: string, password: string) => {
    const { data } = await api.post('/auth/register', { email, password });
    return data;
  },
  login: async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.token) {
      localStorage.setItem('token', data.token);
    }
    return data;
  },
  logout: () => {
    localStorage.removeItem('token');
  },
  getToken: () => localStorage.getItem('token'),
};

// Missiles API
export const missilesAPI = {
  getAll: async () => {
    const { data } = await api.get('/missiles');
    return data;
  },
  create: async (missile: { name: string; type: string; speed: number; status?: string }) => {
    const { data } = await api.post('/missiles', missile);
    return data;
  },
};

// Telemetry API
export const telemetryAPI = {
  getAll: async () => {
    const { data } = await api.get('/telemetry');
    return data;
  },
  getById: async (id: string) => {
    const { data } = await api.get(`/telemetry/${id}`);
    return data;
  },
  create: async (telemetry: { sourceId?: string; data: any }) => {
    const { data } = await api.post('/telemetry', telemetry);
    return data;
  },
};

// Radar API
export const radarAPI = {
  getAll: async () => {
    const { data } = await api.get('/radar');
    return data;
  },
  create: async (radarObject: { label?: string; kind?: string; position: { lat: number; lng: number; alt: number }; velocity?: { x: number; y: number; z: number } }) => {
    const { data } = await api.post('/radar', radarObject);
    return data;
  },
};

// System API
export const systemAPI = {
  health: async () => {
    const { data } = await api.get('/system/health');
    return data;
  },
  stats: async () => {
    const { data } = await api.get('/system/stats');
    return data;
  },
};

export default api;
