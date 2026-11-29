import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE}/auth/refresh/`, { refresh: refreshToken });
          if (res.data?.tokens?.access) {
            localStorage.setItem('access_token', res.data.tokens.access);
            originalRequest.headers.Authorization = `Bearer ${res.data.tokens.access}`;
            return api(originalRequest);
          }
        } catch (refreshErr) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.put('/auth/profile/', data),
};

export const productsAPI = {
  getAll: (params) => api.get('/products/', { params }),
  getById: (id) => api.get(`/products/${id}/`),
  create: (data) => api.post('/products/', data),
  update: (id, data) => api.put(`/products/${id}/`, data),
  delete: (id) => api.delete(`/products/${id}/`),
  getCategories: () => api.get('/categories/'),
  getReviews: (id) => api.get(`/products/${id}/reviews/`),
  addReview: (data) => api.post('/reviews/', data),
};

export const cartAPI = {
  get: () => api.get('/cart/'),
  add: (productId, quantity = 1) => api.post('/cart/', { product_id: productId, quantity }),
  update: (id, quantity) => api.put(`/cart/${id}/`, { quantity }),
  remove: (id) => api.delete(`/cart/${id}/`),
  clear: () => api.delete('/cart/'),
};

export const ordersAPI = {
  getAll: (params) => api.get('/orders/', { params }),
  getById: (id) => api.get(`/orders/${id}/`),
  create: (data) => api.post('/orders/', data),
  updateStatus: (id, status, note = '') => api.patch(`/orders/${id}/status/`, { status, note }),
};

export const farmerAPI = {
  getDashboard: () => api.get('/farmer/dashboard/'),
  getAnalytics: () => api.get('/farmer/analytics/'),
  getOrders: () => api.get('/farmer/orders/'),
  getProducts: () => api.get('/farmer/products/'),
};

export const consumerAPI = {
  getDashboard: () => api.get('/consumer/dashboard/'),
  getWishlist: () => api.get('/consumer/wishlist/'),
  toggleWishlist: (productId) => api.post('/consumer/wishlist/', { product_id: productId }),
  removeWishlist: (id) => api.delete(`/consumer/wishlist/${id}/`),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard/'),
  getUsers: (params) => api.get('/admin/users/', { params }),
  verifyFarmer: (id, action, notes) => api.patch(`/admin/farmers/${id}/verify/`, { action, notes }),
  updateUserStatus: (id, status) => api.patch(`/admin/users/${id}/status/`, { status }),
  getOrders: () => api.get('/admin/orders/'),
  getProducts: () => api.get('/admin/products/'),
  deleteProduct: (id) => api.delete(`/admin/products/${id}/`),
};

export const homepageAPI = {
  getStats: () => api.get('/homepage/stats/'),
  getFeaturedProducts: (limit = 6) => api.get('/products/featured/', { params: { limit } }),
  getFeaturedReviews: (limit = 6) => api.get('/reviews/featured/', { params: { limit } }),
  getPriceComparison: (params) => api.get('/price-comparison/', { params }),
  subscribeNewsletter: (email) => api.post('/newsletter/subscribe/', { email }),
};

export default api;
