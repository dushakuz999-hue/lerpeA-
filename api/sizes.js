import apiClient from './client';

export const getSizes = async () => {
  const response = await apiClient.get('/sizes');
  return response.data;
};
