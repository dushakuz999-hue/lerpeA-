import apiClient from './client';

export const getProducts = async (params = {}) => {
  const response = await apiClient.get('/products', { params });
  return response.data;
};

export const getProductById = async (id) => {
  const response = await apiClient.get(`/products/${id}`);
  return response.data;
};

export const getAdminProducts = async (params = {}) => {
  const response = await apiClient.get('/admin/products', { params });
  return response.data;
};

export const createProduct = async (data) => {
  const config = data instanceof FormData ? {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  } : {};
  
  const response = await apiClient.post('/admin/products', data, config);
  return response.data;
};

export const updateProduct = async (id, data) => {
  const config = data instanceof FormData ? {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  } : {};
  
  const response = await apiClient.put(`/admin/products/${id}`, data, config);
  return response.data;
};

export const getAdminProductById = async (id) => {
  const response = await apiClient.get(`/admin/products/${id}`);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await apiClient.delete(`/admin/products/${id}`);
  return response.data;
};

export const getProductVariants = async (productId) => {
  const response = await apiClient.get(`/admin/products/${productId}/variants`);
  return response.data;
};

export const addOrUpdateVariant = async (productId, data) => {
  const response = await apiClient.post(`/admin/products/${productId}/variants`, data);
  return response.data;
};

export const updateVariantStock = async (productId, sizeId, stock) => {
  const response = await apiClient.patch(`/admin/products/${productId}/variants/${sizeId}/stock`, { stock });
  return response.data;
};

export const deleteVariant = async (productId, sizeId) => {
  const response = await apiClient.delete(`/admin/products/${productId}/variants/${sizeId}`);
  return response.data;
};

export const bulkUpdateVariants = async (productId, variants) => {
  const response = await apiClient.put(`/admin/products/${productId}/variants/bulk`, { variants });
  return response.data;
};
