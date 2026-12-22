import api from '@/lib/axios';

export const registerApi = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data;
};

export const loginApi = async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  return data;
};

export const refreshSessionApi = async () => {
  const { data } = await api.post('/auth/refresh');
  return data;
};

export const logoutApi = async () => {
  const { data } = await api.post('/auth/logout');
  return data;
};

export const getCurrentUserApi = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};
