import api from './api';

export const authService = {
  signup: async (formData) => {
    const response = await api.post('/auth/seller/signup', formData);
    return response.data;
  },
  login: async (uniqueLoginId, password) => {
    const response = await api.post('/auth/seller/login', { uniqueLoginId, password });
    return response.data;
  },
  getProfile: async () => {
    const response = await api.get('/seller/profile');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/seller/profile', data);
    return response.data;
  },
  uploadAvatar: async (formData) => {
    const response = await api.put('/seller/upload-avatar', formData);
    return response.data;
  },
  updateBusinessInfo: async (data) => {
    const response = await api.put('/seller/update-business-info', data);
    return response.data;
  },
  updateBankDetails: async (data) => {
    const response = await api.put('/seller/update-bank-details', data);
    return response.data;
  },
  requestVerification: async () => {
    const response = await api.post('/seller/request-verification');
    return response.data;
  },
  getEarningsByMonth: async () => {
    const response = await api.get('/seller/earnings-by-month');
    return response.data;
  },
  markNotificationsRead: async () => {
    const response = await api.put('/seller/notifications/read');
    return response.data;
  },
  getNegotiations: async () => {
    const response = await api.get('/negotiate/seller-negotiations');
    return response.data;
  }
};
