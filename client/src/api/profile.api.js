import api from '@/lib/axios';

export const getMyProfileApi = async () => {
  const { data } = await api.get('/users/me');
  return data;
};

export const updateMyProfileApi = async (payload) => {
  const { data } = await api.patch('/users/me', payload);
  return data;
};

export const uploadMyAvatarApi = async (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  const { data } = await api.patch('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};
