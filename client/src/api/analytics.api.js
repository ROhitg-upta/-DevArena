import api from '@/lib/axios';

export const getHackathonAnalyticsApi = async (hackathonId, params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get(`/hackathons/${hackathonId}/analytics`, {
    params: cleanParams,
  });
  return data;
};
