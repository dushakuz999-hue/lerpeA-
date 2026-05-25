import apiClient from './client';

export const getCategories = async () => {
  const response = await apiClient.get('/categories');
  return response.data;
};

export const getAdminCategories = async () => {
  const response = await apiClient.get('/admin/categories');
  return response.data;
};

export const createCategory = async (data) => {
  const response = await apiClient.post('/admin/categories', data);
  return response.data;
};

export const updateCategory = async (id, data) => {
  const response = await apiClient.put(`/admin/categories/${id}`, data);
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await apiClient.delete(`/admin/categories/${id}`);
  return response.data;
};
