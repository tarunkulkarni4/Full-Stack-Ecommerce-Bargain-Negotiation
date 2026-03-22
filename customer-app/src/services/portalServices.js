import api from './api';

export const authService = {
  signup: async (formData) => {
    const response = await api.post('/auth/customer/signup', formData);
    return response.data;
  },
  login: async (email, password) => {
    const response = await api.post('/auth/customer/login', { email, password });
    return response.data;
  }
};

export const productService = {
  getAllProducts: async (category = '') => {
    const response = await api.get(`/products${category ? `?category=${category}` : ''}`);
    return response.data;
  },
  getProductById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },
  addReview: async (id, rating, comment) => {
    const response = await api.post(`/products/${id}/review`, { rating, comment });
    return response.data;
  }
};

export const negotiationService = {
  startNegotiation: async (productId, offeredPrice) => {
    const response = await api.post('/negotiate', { productId, offeredPrice });
    return response.data;
  },
  getNegotiationStatus: async (negotiationId) => {
    const response = await api.get(`/negotiate/${negotiationId}`);
    return response.data;
  },
  acceptCounterOffer: async (negotiationId) => {
    const response = await api.post(`/negotiate/accept-counter/${negotiationId}`);
    return response.data;
  },
  getMyNegotiations: async () => {
    const response = await api.get('/negotiate/my-negotiations');
    return response.data;
  },
  getProductNegotiationStatus: async (productId) => {
    const response = await api.get(`/negotiate/status/${productId}`);
    return response.data;
  },
  getActiveNegotiations: async () => {
    const response = await api.get('/negotiate/active');
    return response.data;
  }
};

export const orderService = {
  placeOrder: async (negotiationId, paymentMethod) => {
    const response = await api.post('/orders/place', { negotiationId, paymentMethod });
    return response.data;
  },
  verifyPayment: async (sessionId) => {
    const response = await api.post('/orders/verify-payment', { sessionId });
    return response.data;
  },
  getMyOrders: async () => {
    const response = await api.get('/orders/my-orders');
    return response.data;
  }
};

export const customerService = {
  getProfile: async () => {
    const response = await api.get('/customer/profile');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/customer/profile', data);
    return response.data;
  },
  uploadAvatar: async (formData) => {
    const response = await api.put('/customer/upload-avatar', formData);
    return response.data;
  },
  getAddresses: async () => {
    const response = await api.get('/customer/addresses');
    return response.data;
  },
  addAddress: async (addr) => {
    const response = await api.post('/customer/addresses', addr);
    return response.data;
  },
  editAddress: async (id, addr) => {
    const response = await api.put(`/customer/addresses/${id}`, addr);
    return response.data;
  },
  deleteAddress: async (id) => {
    const response = await api.delete(`/customer/addresses/${id}`);
    return response.data;
  },
  setDefaultAddress: async (id) => {
    const response = await api.put(`/customer/addresses/${id}/set-default`);
    return response.data;
  },
  getWishlist: async () => {
    const response = await api.get('/customer/wishlist');
    return response.data;
  },
  toggleWishlist: async (productId) => {
    const response = await api.post('/customer/wishlist/toggle', { productId });
    return response.data;
  }
};
