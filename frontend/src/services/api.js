import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL || 'http://localhost:5000',
  withCredentials: true
});

// Request interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - auto logout on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
};

// Devices API
export const deviceAPI = {
  getDevices: (page = 1, limit = 100) => api.get(`/devices?page=${page}&limit=${limit}`),
  deleteDevice: (id) => api.delete(`/devices/${id}`),
  updateDevice: (id, data) => api.put(`/devices/${id}`, data),
  sendCommand: (deviceId, command, parameters = {}) => 
    commandAPI.send(deviceId, command, parameters), // ADD THIS LINE - reuse existing commandAPI
};

// Commands API
export const commandAPI = {
  send: (deviceId, command, parameters = {}) => 
    api.post('/commands/send', { device_id: deviceId, command, parameters }),
  getHistory: (deviceId) => api.get(`/commands/history/${deviceId}`),
};

// Reports API
export const reportAPI = {
  generate: (params) => api.get('/reports/generate', { params }),
  exportCSV: (params) => api.get('/reports/export', { 
    params, 
    responseType: 'blob' 
  }),
};

export const sendCommand = (deviceId, command, value) => {
  return commandAPI.send(deviceId, command, { value });
};

export default api;
