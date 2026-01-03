import axios from 'axios';

const API_BASE = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (email, password) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
      api.put('/auth/change-password', { currentPassword, newPassword }),
  deleteAccount: (password) =>
      api.delete('/auth/delete-account', { data: { password } }),
};

// Stock APIs
export const stockAPI = {
  getQuote: (symbol) => api.get(`/stocks/quote/${symbol}`),
  search: (query) => api.get(`/stocks/search?query=${query}`),
};

// Portfolio APIs (Container structure)
export const portfolioAPI = {
  getAll: () => api.get('/portfolios'),
  get: (id) => api.get(`/portfolios/${id}`),
  getSummary: (id) => api.get(`/portfolios/${id}/summary`),
  create: (name, description) => api.post('/portfolios', { name, description }),
  update: (id, name, description) => api.put(`/portfolios/${id}`, { name, description }),
  delete: (id) => api.delete(`/portfolios/${id}`),
  addHolding: (portfolioId, data) => api.post(`/portfolios/${portfolioId}/holdings`, data),
  updateHolding: (portfolioId, holdingId, data) => api.put(`/portfolios/${portfolioId}/holdings/${holdingId}`, data),
  deleteHolding: (portfolioId, holdingId) => api.delete(`/portfolios/${portfolioId}/holdings/${holdingId}`),
};

// Watchlist APIs (Container structure)
export const watchlistAPI = {
  getAll: () => api.get('/watchlists'),
  get: (id) => api.get(`/watchlists/${id}`),
  create: (name) => api.post('/watchlists', { name }),
  delete: (id) => api.delete(`/watchlists/${id}`),
  addItem: (watchlistId, symbol, companyName, notes) =>
      api.post(`/watchlists/${watchlistId}/items`, { symbol, companyName, notes }),
  deleteItem: (watchlistId, itemId) => api.delete(`/watchlists/${watchlistId}/items/${itemId}`),
};

// Document APIs
export const documentAPI = {
  upload: (file, description) => {
    const formData = new FormData();
    formData.append('file', file);
    if (description) formData.append('description', description);
    return api.post('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getAll: () => api.get('/documents'),
  delete: (id) => api.delete(`/documents/${id}`),
  search: (query, documentId) => api.post('/documents/search', { query, documentId, limit: 5 }),
  ask: (question, documentId) => api.post('/documents/ask', { question, documentId }),
};

// RAG APIs
export const ragAPI = {
  ask: (question) => api.post('/rag/ask', { question }),
};

export default api;