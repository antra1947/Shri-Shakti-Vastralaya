import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
});

// Attach token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle token expiry
api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err.response?.data || { message: 'Network error. Please check your connection.' });
  }
);

export default api;

// Convenience helpers
export const auth = {
  register: d => api.post('/auth/register', d),
  login: d => api.post('/auth/login', d),
  me: () => api.get('/auth/me'),
  updateProfile: d => api.patch('/auth/update-profile', d),
  changePassword: d => api.patch('/auth/change-password', d),
  forgotPassword: d => api.post('/auth/forgot-password', d),
  resetPassword: (token, d) => api.post(`/auth/reset-password/${token}`, d),
  addAddress: d => api.post('/auth/addresses', d),
  updateAddress: (id, d) => api.patch(`/auth/addresses/${id}`, d),
  deleteAddress: id => api.delete(`/auth/addresses/${id}`),
};

export const products = {
  getAll: params => api.get('/products', { params }),
  get: slug => api.get(`/products/${slug}`),
  getSimilar: id => api.get(`/products/${id}/similar`),
  search: q => api.get('/products/search/suggestions', { params: { q } }),
};

export const categories = {
  getAll: params => api.get('/categories', { params }),
  get: slug => api.get(`/categories/${slug}`),
};

export const cart = {
  get: () => api.get('/cart'),
  add: d => api.post('/cart/add', d),
  update: (itemId, d) => api.patch(`/cart/items/${itemId}`, d),
  remove: itemId => api.delete(`/cart/items/${itemId}`),
  applyCoupon: d => api.post('/cart/coupon', d),
  removeCoupon: () => api.delete('/cart/coupon'),
};

export const wishlist = {
  get: () => api.get('/wishlist'),
  toggle: productId => api.post('/wishlist/toggle', { productId }),
  moveToCart: productId => api.post('/wishlist/move-to-cart', { productId }),
};

export const orders = {
  create: d => api.post('/orders', d),
  getMy: params => api.get('/orders/my', { params }),
  get: orderId => api.get(`/orders/${orderId}`),
  cancel: (orderId, reason) => api.patch(`/orders/${orderId}/cancel`, { reason }),
  requestReturn: (orderId, reason) => api.patch(`/orders/${orderId}/return`, { reason }),
};

export const reviews = {
  create: d => api.post('/reviews', d),
  getForProduct: productId => api.get(`/reviews/product/${productId}`),
  getStore: params => api.get('/reviews/store', { params }),
};

export const store = {
  getSettings: () => api.get('/store/settings'),
};

export const payments = {
  createRazorpay: d => api.post('/payments/razorpay/create-order', d),
  verifyRazorpay: d => api.post('/payments/razorpay/verify', d),
};

// Admin
export const adminApi = {
  getStats: () => api.get('/orders/admin/stats'),
  getOrders: params => api.get('/orders/admin/all', { params }),
  updateOrderStatus: (id, d) => api.patch(`/orders/admin/${id}/status`, d),
  getProducts: params => api.get('/products', { params }),
  createProduct: d => api.post('/products/admin', d),
  updateProduct: (id, d) => api.patch(`/products/admin/${id}`, d),
  deleteProduct: id => api.delete(`/products/admin/${id}`),
  uploadImages: (id, fd) => api.post(`/products/admin/${id}/images`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getCategories: () => api.get('/categories'),
  createCategory: d => api.post('/categories', d),
  updateCategory: (id, d) => api.patch(`/categories/${id}`, d),
  deleteCategory: id => api.delete(`/categories/${id}`),
  getCustomers: params => api.get('/admin/customers', { params }),
  toggleCustomer: id => api.patch(`/admin/customers/${id}/toggle`),
  getLowStock: () => api.get('/admin/inventory/low-stock'),
  updateStock: (id, d) => api.patch(`/admin/inventory/${id}/stock`, d),
  getCoupons: () => api.get('/coupons'),
  createCoupon: d => api.post('/coupons', d),
  updateCoupon: (id, d) => api.patch(`/coupons/${id}`, d),
  deleteCoupon: id => api.delete(`/coupons/${id}`),
  getReviews: params => api.get('/reviews/admin/all', { params }),
  updateReview: (id, d) => api.patch(`/reviews/admin/${id}`, d),
  deleteReview: id => api.delete(`/reviews/admin/${id}`),
  getSettings: () => api.get('/store/settings'),
  updateSettings: d => api.patch('/store/settings', d),
};
