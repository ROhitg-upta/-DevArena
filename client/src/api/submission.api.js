import api from '@/lib/axios';

export const createSubmissionApi = async (payload) => {
  const { data } = await api.post('/submissions', payload);
  return data;
};

export const getMySubmissionsApi = async () => {
  const { data } = await api.get('/submissions/me');
  return data;
};

export const getSubmissionByIdApi = async (id) => {
  const { data } = await api.get(`/submissions/${id}`);
  return data;
};

export const updateSubmissionApi = async (id, payload) => {
  const { data } = await api.patch(`/submissions/${id}`, payload);
  return data;
};

export const submitProjectApi = async (id) => {
  const { data } = await api.post(`/submissions/${id}/submit`);
  return data;
};

export const uploadThumbnailApi = async (id, file) => {
  const formData = new FormData();
  formData.append('thumbnail', file);
  const { data } = await api.post(`/submissions/${id}/thumbnail`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const uploadScreenshotsApi = async (id, files) => {
  const formData = new FormData();
  for (const file of files) {
    formData.append('screenshots', file);
  }
  const { data } = await api.post(`/submissions/${id}/screenshots`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const removeScreenshotApi = async (id, publicId) => {
  const { data } = await api.delete(
    `/submissions/${id}/screenshots/${encodeURIComponent(publicId)}`
  );
  return data;
};

export const listHackathonSubmissionsApi = async (hackathonId, params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get(`/hackathons/${hackathonId}/submissions`, {
    params: cleanParams,
  });
  return data;
};

export const disqualifySubmissionApi = async (id, reason) => {
  const { data } = await api.patch(`/submissions/${id}/disqualify`, { reason });
  return data;
};
