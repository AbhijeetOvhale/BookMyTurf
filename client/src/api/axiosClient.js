// BookMyTurf/client/src/api/axiosClient.js
import axios from 'axios';

export const api = axios.create({ baseURL: '/api', withCredentials: true, timeout: 70000 });

let accessToken = null;
let refreshing = null;
let onExpired = () => {};

export const setAccessToken = (token) => { accessToken = token; };
export const setExpiredHandler = (handler) => { onExpired = handler; };
export const getErrorMessage = (error) =>
  error.response?.data?.message || 'Server not reachable. Try again.';

export function refreshSession() {
  if (!refreshing) {
    const run = async () => {
      const { data } = await api.post('/auth/refresh');
      accessToken = data.data.accessToken;
      return data.data.user;
    };
    const task = navigator.locks ? navigator.locks.request('auth-refresh', run) : run();
    refreshing = task.finally(() => { refreshing = null; });
  }
  return refreshing;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error;
  const isAuthAction = /\/auth\/(login|register|refresh|logout)$/.test(config?.url ?? '');
  if (response?.status !== 401 || !config || config._retried || isAuthAction) throw error;

  config._retried = true;
  try {
    await refreshSession();
  } catch {
    onExpired();
    throw error;
  }
  return api(config);
});