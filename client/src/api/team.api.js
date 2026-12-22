import api from '@/lib/axios';

export const createTeamApi = async (payload) => {
  const { data } = await api.post('/teams', payload);
  return data;
};

export const getMyTeamsApi = async () => {
  const { data } = await api.get('/teams/me');
  return data;
};

export const getTeamByIdApi = async (id) => {
  const { data } = await api.get(`/teams/${id}`);
  return data;
};

export const joinTeamApi = async (inviteCode) => {
  const { data } = await api.post('/teams/join', { inviteCode });
  return data;
};

export const leaveTeamApi = async (id) => {
  const { data } = await api.post(`/teams/${id}/leave`);
  return data;
};

export const lockTeamApi = async (id) => {
  const { data } = await api.patch(`/teams/${id}/lock`);
  return data;
};

export const transferLeaderApi = async (id, newLeaderId) => {
  const { data } = await api.patch(`/teams/${id}/transfer-leader`, { newLeaderId });
  return data;
};

export const removeTeamMemberApi = async (id, userId) => {
  const { data } = await api.delete(`/teams/${id}/members/${userId}`);
  return data;
};

export const regenerateInviteApi = async (id) => {
  const { data } = await api.post(`/teams/${id}/regenerate-invite`);
  return data;
};

export const listHackathonTeamsApi = async (hackathonId, params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get(`/hackathons/${hackathonId}/teams`, { params: cleanParams });
  return data;
};
