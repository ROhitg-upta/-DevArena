import api from '@/lib/axios';

export const listNotificationsApi = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/notifications', { params: cleanParams });
  return data;
};

export const getUnreadCountApi = async () => {
  const { data } = await api.get('/notifications/unread-count');
  return data;
};

export const markNotificationReadApi = async (id) => {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data;
};

export const markAllNotificationsReadApi = async () => {
  const { data } = await api.patch('/notifications/read-all');
  return data;
};
