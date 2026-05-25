import apiClient from './client';

export const getBrands = async () => {
  const response = await apiClient.get('/brands');
  return response.data;
};

export const getAdminBrands = async () => {
  const response = await apiClient.get('/admin/brands');
  return response.data;
};

export const createBrand = async (data) => {
  const response = await apiClient.post('/admin/brands', data);
  return response.data;
};

export const updateBrand = async (id, data) => {
  const response = await apiClient.put(`/admin/brands/${id}`, data);
  return response.data;
};

export const deleteBrand = async (id) => {
  const response = await apiClient.delete(`/admin/brands/${id}`);
  return response.data;
};
