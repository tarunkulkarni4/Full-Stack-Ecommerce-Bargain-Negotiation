import api from './api';

export const adminService = {
  login: async (email, password) => {
    const response = await api.post('/auth/admin/login', { email, password });
    return response.data;
  },

  getPendingProducts: async () => {
    const response = await api.get('/admin/pending-products');
    return response.data;
  },

  approveProduct: async (id) => {
    const response = await api.put(`/admin/approve-product/${id}`);
    return response.data;
  },

  rejectProduct: async (id) => {
    const response = await api.put(`/admin/reject-product/${id}`);
    return response.data;
  },

  getAllSellers: async () => {
    const response = await api.get('/admin/all-sellers');
    return response.data;
  },

  getAllCustomers: async () => {
    const response = await api.get('/admin/all-customers');
    return response.data;
  },

  getAllOrders: async () => {
    const response = await api.get('/admin/all-orders');
    return response.data;
  },

  getAllProducts: async () => {
    const response = await api.get('/products');
    return response.data;
  },

  deleteProduct: async (id, reason) => {
    const response = await api.delete(`/admin/delete-product/${id}`, { data: { reason } });
    return response.data;
  },

  getDeletedProducts: async () => {
    const response = await api.get('/admin/deleted-products');
    return response.data;
  },

  verifySeller: async (id) => {
    const response = await api.put(`/admin/verify-seller/${id}`);
    return response.data;
  },

  rejectSellerVerification: async (id) => {
    const response = await api.put(`/admin/reject-seller-verification/${id}`);
    return response.data;
  },

  getPlatformStats: async () => {
    const response = await api.get('/admin/platform-stats');
    return response.data;
  },

  getActivityLog: async () => {
    const response = await api.get('/admin/activity-log');
    return response.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await api.put('/admin/change-password', { currentPassword, newPassword });
    return response.data;
  },

  getAllNegotiations: async () => {
    const response = await api.get('/admin/negotiations');
    return response.data;
  },

  getBlockedCustomers: async () => {
    const response = await api.get('/admin/blocked-customers');
    return response.data;
  },

  getLowTrustCustomers: async () => {
    const response = await api.get('/admin/low-trust-customers');
    return response.data;
  },

  unblockNegotiation: async (customerId, productId) => {
    const response = await api.put('/admin/unblock-negotiation', { customerId, productId });
    return response.data;
  },
  
  getNotifications: async () => {
    const response = await api.get('/admin/notifications');
    return response.data;
  },

  markNotificationAsRead: async (id) => {
    const response = await api.put(`/admin/notifications/${id}/read`);
    return response.data;
  }
};
