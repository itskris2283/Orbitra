import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('orbitra_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('orbitra_token');
      localStorage.removeItem('orbitra_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ---------------------------------------------------------------------------
// Auth endpoints
// ---------------------------------------------------------------------------
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// ---------------------------------------------------------------------------
// Upload endpoint (multipart/form-data)
// ---------------------------------------------------------------------------
export const uploadAPI = {
  uploadFile: (formData, onProgress) =>
    api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(pct);
        }
      },
    }),
};

// ---------------------------------------------------------------------------
// Itinerary endpoints
// ---------------------------------------------------------------------------
export const itineraryAPI = {
  generate: (data) => api.post('/itinerary/generate', data),
  getAll: () => api.get('/itinerary'),
  getById: (id) => api.get(`/itinerary/${id}`),
  delete: (id) => api.delete(`/itinerary/${id}`),
  regenerate: (id) => api.post(`/itinerary/${id}/regenerate`),
};

// ---------------------------------------------------------------------------
// Share endpoint (public, no auth)
// ---------------------------------------------------------------------------
export const shareAPI = {
  getShared: (shareId) => api.get(`/share/${shareId}`),
};

export default api;
