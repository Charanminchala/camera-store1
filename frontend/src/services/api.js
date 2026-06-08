const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('cs_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const request = async (endpoint, options = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
      ...options.headers,
    },
    ...options,
  };
  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body);
  }
  const response = await fetch(url, config);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `HTTP error ${response.status}`);
  }
  return data;
};

// Auth
export const authAPI = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  getMe: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/update-profile', { method: 'PUT', body }),
  changePassword: (body) => request('/auth/change-password', { method: 'PUT', body }),
};

// Products
export const productAPI = {
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/products${query ? '?' + query : ''}`);
  },
  getProduct: (slug) => request(`/products/${slug}`),
  getProductById: (id) => request(`/products/id/${id}`),
  getRelated: (id) => request(`/products/related/${id}`),
  getFilterMeta: () => request('/products/filters/meta'),
  createProduct: (body) => request('/products', { method: 'POST', body }),
  updateProduct: (id, body) => request(`/products/${id}`, { method: 'PUT', body }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
};

// Cart
export const cartAPI = {
  getCart: () => request('/cart'),
  addToCart: (productId, quantity = 1) => request('/cart/add', { method: 'POST', body: { productId, quantity } }),
  updateCartItem: (productId, quantity) => request('/cart/update', { method: 'PUT', body: { productId, quantity } }),
  removeFromCart: (productId) => request(`/cart/remove/${productId}`, { method: 'DELETE' }),
  clearCart: () => request('/cart/clear', { method: 'DELETE' }),
  applyCoupon: (code) => request('/cart/coupon', { method: 'POST', body: { code } }),
};

// Orders
export const orderAPI = {
  createOrder: (body) => request('/orders', { method: 'POST', body }),
  getMyOrders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/orders/my${query ? '?' + query : ''}`);
  },
  getOrder: (id) => request(`/orders/${id}`),
  markPaid: (id, paymentResult) => request(`/orders/${id}/pay`, { method: 'PUT', body: { paymentResult } }),
  cancelOrder: (id) => request(`/orders/${id}/cancel`, { method: 'PUT' }),
};

// User
export const userAPI = {
  toggleWishlist: (productId) => request('/users/wishlist/toggle', { method: 'POST', body: { productId } }),
  getWishlist: () => request('/users/wishlist'),
  addAddress: (body) => request('/users/addresses', { method: 'POST', body }),
  updateAddress: (id, body) => request(`/users/addresses/${id}`, { method: 'PUT', body }),
  deleteAddress: (id) => request(`/users/addresses/${id}`, { method: 'DELETE' }),
};

// Reviews
export const reviewAPI = {
  getProductReviews: (productId, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/reviews/product/${productId}${query ? '?' + query : ''}`);
  },
  createReview: (body) => request('/reviews', { method: 'POST', body }),
  deleteReview: (id) => request(`/reviews/${id}`, { method: 'DELETE' }),
};

// Admin
export const adminAPI = {
  getDashboard: () => request('/admin/dashboard'),
  getAllOrders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/orders${query ? '?' + query : ''}`);
  },
  updateOrderStatus: (id, body) => request(`/admin/orders/${id}/status`, { method: 'PUT', body }),
  getAllUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/users${query ? '?' + query : ''}`);
  },
  toggleUserStatus: (id) => request(`/admin/users/${id}/toggle-status`, { method: 'PUT' }),
  getInventory: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/admin/inventory${query ? '?' + query : ''}`);
  },
  updateStock: (id, stock) => request(`/admin/inventory/${id}`, { method: 'PUT', body: { stock } }),
};

// Payment
export const paymentAPI = {
  createIntent: (amount) => request('/payment/create-intent', { method: 'POST', body: { amount } }),
  verify: (body) => request('/payment/verify', { method: 'POST', body }),
};

// AI
export const aiAPI = {
  chat: (message, history = []) => request('/ai/chat', { method: 'POST', body: { message, history } }),
  getRecommendations: (body) => request('/ai/recommendations', { method: 'POST', body }),
};
