import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        // Optional redirect or token clear
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me')
};

export const productAPI = {
  getProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`)
};

export const orderAPI = {
  createOrder: (orderData) => api.post('/orders', orderData),
  getMyOrders: () => api.get('/orders/my-orders'),
  getCustomerOrders: (customerId) => api.get(`/orders/customer/${customerId}`),
  getAllOrders: () => api.get('/orders')
};

export const customerAPI = {
  getMyAnalytics: () => api.get('/customers/my-analytics'),
  getCustomerAnalytics: (id) => api.get(`/customers/${id}/analytics`),
  getAllCustomers: () => api.get('/customers')
};

export const recommendationAPI = {
  getRecommendations: (customerId, params) => api.get(`/recommendations/${customerId || ''}`, { params }),
  generateRecommendations: (data) => api.post('/recommendations/generate', data),
  getPopular: (params) => api.get('/recommendations/popular', { params })
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getSales: () => api.get('/admin/sales'),
  getMetrics: (k = 5) => api.get('/admin/metrics', { params: { k } }),
  uploadDataset: (formData) => api.post('/admin/dataset/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};

export const aiAPI = {
  analyzeCustomer: (data) => api.post('/ai/analyze-customer', data),
  explainRecommendation: (data) => api.post('/ai/explain-recommendation', data),
  getBusinessInsights: () => api.get('/ai/business-insights'),
  chat: (data) => api.post('/ai/chat', data)
};

export default api;
