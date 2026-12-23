import api from '@/lib/axios';

export const listAnnouncementsApi = async (hackathonId) => {
  const { data } = await api.get(`/hackathons/${hackathonId}/announcements`);
  return data;
};

export const createAnnouncementApi = async (hackathonId, payload) => {
  const { data } = await api.post(`/hackathons/${hackathonId}/announcements`, payload);
  return data;
};

export const updateAnnouncementApi = async (id, payload) => {
  const { data } = await api.patch(`/announcements/${id}`, payload);
  return data;
};

export const deleteAnnouncementApi = async (id) => {
  const { data } = await api.delete(`/announcements/${id}`);
  return data;
};
