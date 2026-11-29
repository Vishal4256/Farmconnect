import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export const tokenStorage = {
  get(key) {
    return localStorage.getItem(key) || sessionStorage.getItem(key);
  },
  setSession(tokens, user, rememberMe = false) {
    this.clear();
    const target = rememberMe ? localStorage : sessionStorage;
    target.setItem('access_token', tokens.access);
    if (tokens.refresh) {
      target.setItem('refresh_token', tokens.refresh);
    }
    if (user) {
      target.setItem('user', JSON.stringify(user));
    }
    target.setItem('remember_me', rememberMe ? 'true' : 'false');
  },
  updateTokens(tokens) {
    const useLocal = localStorage.getItem('access_token') !== null || localStorage.getItem('refresh_token') !== null;
    const target = useLocal ? localStorage : sessionStorage;
    if (tokens.access) target.setItem('access_token', tokens.access);
    if (tokens.refresh) target.setItem('refresh_token', tokens.refresh);
  },
  updateUser(user) {
    const useLocal = localStorage.getItem('access_token') !== null || localStorage.getItem('user') !== null;
    const target = useLocal ? localStorage : sessionStorage;
    target.setItem('user', JSON.stringify(user));
  },
  clear() {
    ['access_token', 'refresh_token', 'user', 'remember_me'].forEach((k) => {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    });
  },
};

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
    const token = tokenStorage.get('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling 401 and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {};
    const url = originalRequest.url || '';
    const isAuthEndpoint =
      url.includes('/auth/login/') ||
      url.includes('/auth/register/') ||
      url.includes('/auth/refresh/') ||
      url.includes('/auth/logout/');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      const refreshToken = tokenStorage.get('refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE}/auth/refresh/`, { refresh: refreshToken });
          if (res.data?.tokens?.access) {
            tokenStorage.updateTokens(res.data.tokens);
            originalRequest.headers.Authorization = `Bearer ${res.data.tokens.access}`;
            return api(originalRequest);
          }
        } catch (refreshErr) {
          tokenStorage.clear();
        }
      } else {
        tokenStorage.clear();
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  me: () => api.get('/auth/me/'),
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
