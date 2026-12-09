import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('finsight_id_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = false;
let refreshPromise = null;
async function refreshFirebaseToken() {
  const refreshToken = localStorage.getItem('finsight_refresh_token');
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  if (!refreshToken || !apiKey || apiKey.startsWith('YOUR_')) throw new Error('Session expired. Please sign in again.');
  if (!refreshPromise) {
    refreshing = true;
    refreshPromise = fetch(`https://securetoken.googleapis.com/v1/token?key=${apiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }),
    }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error('Session expired. Please sign in again.');
      localStorage.setItem('finsight_id_token', data.id_token);
      localStorage.setItem('finsight_refresh_token', data.refresh_token);
      return data.id_token;
    }).finally(() => { refreshing = false; refreshPromise = null; });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {};
    if (error.response?.status === 401 && !original._retry && !original.url?.includes('/auth/')) {
      original._retry = true;
      try {
        const token = await refreshFirebaseToken();
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch { /* clear the invalid session below */ }
    }
    const message = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Request failed.';
    if (error.response?.status === 401 || original._retry) {
      localStorage.removeItem('finsight_id_token');
      localStorage.removeItem('finsight_refresh_token');
      localStorage.removeItem('finsight_session');
      window.dispatchEvent(new Event('finsight:unauthorized'));
    }
    return Promise.reject(new Error(message));
  }
);

export const unwrap = (response) => response.data?.data ?? response.data;
export default api;
