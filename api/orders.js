import apiClient from './client';

export const createOrder = async (data) => {
  const token = localStorage.getItem('clientToken');
  const response = await apiClient.post('/orders', data, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  return response.data;
};

export const getOrders = async (params = {}) => {
  const response = await apiClient.get('/admin/orders', { params });
  return response.data;
};

export const getOrderById = async (id) => {
  const response = await apiClient.get(`/admin/orders/${id}`);
  return response.data;
};

export const updateOrderStatus = async (id, status) => {
  const response = await apiClient.put(`/admin/orders/${id}/status`, { status });
  return response.data;
};
