import api from '@/lib/axios';

export const registerForHackathonApi = async (hackathonId) => {
  const { data } = await api.post(`/hackathons/${hackathonId}/register`);
  return data;
};

export const cancelRegistrationApi = async (hackathonId) => {
  const { data } = await api.delete(`/hackathons/${hackathonId}/register`);
  return data;
};

export const getMyRegistrationApi = async (hackathonId) => {
  const { data } = await api.get(`/hackathons/${hackathonId}/registrations/me`);
  return data;
};
