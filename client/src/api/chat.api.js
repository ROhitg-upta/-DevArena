import api from '@/lib/axios';

export const listTeamMessagesApi = async (teamId, params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get(`/teams/${teamId}/messages`, { params: cleanParams });
  return data;
};

export const editMessageApi = async (id, body) => {
  const { data } = await api.patch(`/messages/${id}`, { body });
  return data;
};

export const deleteMessageApi = async (id) => {
  const { data } = await api.delete(`/messages/${id}`);
  return data;
};
