import api from '@/lib/axios';

export const fetchHealthStatus = async ({ verbose = false } = {}) => {
  const { data } = await api.get('/health', {
    params: verbose ? { verbose: 'true' } : undefined,
  });
  return data;
};
