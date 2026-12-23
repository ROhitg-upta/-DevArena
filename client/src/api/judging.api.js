import api from '@/lib/axios';

export const getRubricApi = async (hackathonId) => {
  const { data } = await api.get(`/hackathons/${hackathonId}/rubric`);
  return data;
};

export const saveRubricApi = async (hackathonId, payload) => {
  const { data } = await api.put(`/hackathons/${hackathonId}/rubric`, payload);
  return data;
};

export const listJudgesApi = async (hackathonId, params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get(`/hackathons/${hackathonId}/judges`, {
    params: cleanParams,
  });
  return data;
};

export const assignJudgeApi = async (hackathonId, payload) => {
  const { data } = await api.post(`/hackathons/${hackathonId}/judges`, payload);
  return data;
};

export const removeJudgeApi = async (hackathonId, judgeId) => {
  const { data } = await api.delete(`/hackathons/${hackathonId}/judges/${judgeId}`);
  return data;
};

export const getJudgeAssignmentsApi = async () => {
  const { data } = await api.get('/judge/assignments');
  return data;
};

export const getJudgeSubmissionWorkspaceApi = async (submissionId) => {
  const { data } = await api.get(`/judge/submissions/${submissionId}`);
  return data;
};

export const saveJudgeScoreApi = async (submissionId, payload) => {
  const { data } = await api.post(`/judge/submissions/${submissionId}/score`, payload);
  return data;
};

export const submitJudgeScoreApi = async (scoreId) => {
  const { data } = await api.patch(`/judge/scores/${scoreId}/submit`);
  return data;
};

export const reopenJudgeScoreApi = async (scoreId) => {
  const { data } = await api.patch(`/judge/scores/${scoreId}/reopen`);
  return data;
};

export const getLeaderboardApi = async (hackathonId) => {
  const { data } = await api.get(`/hackathons/${hackathonId}/leaderboard`);
  return data;
};

export const publishResultsApi = async (hackathonId) => {
  const { data } = await api.patch(`/hackathons/${hackathonId}/results/publish`);
  return data;
};

export const exportLeaderboardCsvApi = async (hackathonId) => {
  const response = await api.get(`/hackathons/${hackathonId}/leaderboard/export`, {
    responseType: 'blob',
  });
  const disposition = response.headers?.['content-disposition'] || '';
  const match = disposition.match(/filename="([^"]+)"/i);
  return {
    blob: response.data,
    filename: match ? match[1] : 'leaderboard.csv',
  };
};
