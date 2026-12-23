import api from '@/lib/axios';

const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );

export const getAdminStatsApi = async () => {
  const { data } = await api.get('/admin/stats');
  return data;
};

export const listAdminUsersApi = async (params = {}) => {
  const { data } = await api.get('/admin/users', { params: clean(params) });
  return data;
};

export const updateUserRoleApi = async (id, payload) => {
  const { data } = await api.patch(`/admin/users/${id}/role`, payload);
  return data;
};

export const updateUserStatusApi = async (id, payload) => {
  const { data } = await api.patch(`/admin/users/${id}/status`, payload);
  return data;
};

export const listAdminHackathonsApi = async (params = {}) => {
  const { data } = await api.get('/admin/hackathons', { params: clean(params) });
  return data;
};

export const listAuditLogsApi = async (params = {}) => {
  const { data } = await api.get('/admin/audit-logs', { params: clean(params) });
  return data;
};
