import api from '@/lib/axios';

export const listHackathonsApi = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/hackathons', { params: cleanParams });
  return data;
};

export const listMyHackathonsApi = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/hackathons/mine', { params: cleanParams });
  return data;
};

export const getHackathonBySlugApi = async (slug) => {
  const { data } = await api.get(`/hackathons/${slug}`);
  return data;
};

export const createHackathonApi = async (payload) => {
  const { data } = await api.post('/hackathons', payload);
  return data;
};

export const updateHackathonApi = async (id, payload) => {
  const { data } = await api.patch(`/hackathons/${id}`, payload);
  return data;
};

export const publishHackathonApi = async (id) => {
  const { data } = await api.patch(`/hackathons/${id}/publish`);
  return data;
};

export const cancelHackathonApi = async (id) => {
  const { data } = await api.patch(`/hackathons/${id}/cancel`);
  return data;
};

export const deleteHackathonApi = async (id) => {
  const { data } = await api.delete(`/hackathons/${id}`);
  return data;
};

export const uploadHackathonBannerApi = async (id, file) => {
  const formData = new FormData();
  formData.append('banner', file);
  const { data } = await api.patch(`/hackathons/${id}/banner`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};
