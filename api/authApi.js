import axios from 'axios';
import { API_BASE_URL } from '../utils/url';

const authClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

authClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('clientToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

authClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      const isAuthPage = currentPath === '/login' || currentPath === '/register' || currentPath.startsWith('/admin');
      
      if (!isAuthPage) {
        localStorage.removeItem('clientToken');
        localStorage.removeItem('clientUser');
        
        const returnUrl = `${window.location.pathname}${window.location.search}`;
        window.location.href = `/login?returnUrl=${encodeURIComponent(returnUrl)}`;
      }
    }

    return Promise.reject(error);
  }
);

export const registerClient = async (payload) => {
  const response = await authClient.post('/auth/register', payload);
  return response.data;
};

export const loginClient = async (payload) => {
  const response = await authClient.post('/auth/login', payload);
  return response.data;
};

export const logoutClient = async () => {
  const response = await authClient.post('/auth/logout');
  return response.data;
};

export const getProfile = async () => {
  const response = await authClient.get('/profile');
  return response.data;
};

export const updateProfileRequest = async (payload) => {
  const response = await authClient.put('/profile', payload);
  return response.data;
};

export const changePasswordRequest = async (payload) => {
  const response = await authClient.post('/profile/change-password', payload);
  return response.data;
};

export const uploadAvatarRequest = async (file) => {
  const formData = new FormData();
  formData.append('avatar', file);

  const response = await authClient.post('/profile/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return response.data;
};

export const deleteAvatarRequest = async () => {
  const response = await authClient.delete('/profile/avatar');
  return response.data;
};

export const getProfileOrders = async (params = {}) => {
  const response = await authClient.get('/profile/orders', { params });
  return response.data;
};

export default authClient;
