import apiClient from './client';

export const adminLogin = async (credentials) => {
  const response = await apiClient.post('/admin/login', credentials);
  return response.data;
};

export const getSizes = async () => {
  const response = await apiClient.get('/admin/sizes');
  return response.data;
};

export const getAdminProducts = async (params = {}) => {
  const response = await apiClient.get('/admin/products', { params });
  return response.data;
};

export const getAdminProductById = async (id) => {
  const response = await apiClient.get(`/admin/products/${id}`);
  return response.data;
};

export const createProduct = async (productData) => {
  const response = await apiClient.post('/admin/products', productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await apiClient.put(`/admin/products/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await apiClient.delete(`/admin/products/${id}`);
  return response.data;
};
