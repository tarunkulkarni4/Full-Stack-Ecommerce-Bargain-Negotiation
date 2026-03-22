import api from './api';

export const productService = {
  addProduct: async (formData) => {
    // formData should be a FormData object for multipart/form-data
    const response = await api.post('/products/add', formData);
    return response.data;
  },

  getMyProducts: async () => {
    const response = await api.get('/products/my-products');
    return response.data;
  },

  updateNegotiationSettings: async (productId, settings) => {
    const response = await api.put(`/products/${productId}/negotiation-settings`, settings);
    return response.data;
  },

  getProductAnalytics: async (productId) => {
    const response = await api.get(`/seller/product-analytics/${productId}`);
    return response.data;
  }
};
