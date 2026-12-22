import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

let accessToken = null;
let refreshAccessToken = null;
let onAuthFailure = null;
let isRefreshing = false;
let failedQueue = [];

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const getAccessToken = () => accessToken;

export const clearAccessToken = () => {
  accessToken = null;
};

export const configureAuthHandlers = ({ refreshFn, onFailureFn } = {}) => {
  refreshAccessToken = typeof refreshFn === 'function' ? refreshFn : null;
  onAuthFailure = typeof onFailureFn === 'function' ? onFailureFn : null;
};

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token);
    }
  });
  failedQueue = [];
};

const normalizeError = (error) => {
  const payload = error?.response?.data;
  const normalized = new Error(payload?.message || error?.message || 'Network error occurred');
  normalized.success = false;
  normalized.status = error?.response?.status ?? 0;
  normalized.data = payload?.data ?? null;
  normalized.original = error;
  return normalized;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    if (accessToken && !config.headers?.Authorization) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(normalizeError(error))
);

const AUTH_PATHS_SKIP_REFRESH = [
  '/auth/refresh',
  '/auth/login',
  '/auth/register',
  '/auth/logout',
];

const shouldSkipRefresh = (url = '') =>
  AUTH_PATHS_SKIP_REFRESH.some((path) => url.includes(path));

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;

    if (
      status === 401 &&
      refreshAccessToken &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh(originalRequest.url)
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          })
          .catch((queueError) => Promise.reject(normalizeError(queueError)));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshAccessToken();
        setAccessToken(newToken);
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        clearAccessToken();
        processQueue(refreshError, null);
        onAuthFailure?.();
        return Promise.reject(normalizeError(refreshError));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(normalizeError(error));
  }
);

export default api;
