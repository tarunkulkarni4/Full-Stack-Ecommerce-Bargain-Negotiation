import api from './api';

export const orderService = {
  getOrders: async () => {
    const response = await api.get('/orders/seller-orders');
    return response.data;
  },
  getSellerOrders: async () => {
    const response = await api.get('/orders/seller-orders');
    return response.data;
  },
  updateOrderStatus: async (orderId, orderStatus) => {
    const response = await api.put(`/seller/orders/${orderId}/status`, { orderStatus });
    return response.data;
  }
};
