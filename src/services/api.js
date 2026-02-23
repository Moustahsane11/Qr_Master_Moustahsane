const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const buildUrl = (path) => `${API_BASE_URL}${path}`;

const request = async (path, options = {}) => {
  if (!API_BASE_URL) return null; // backend optional; fail silently when not configured
  const res = await fetch(buildUrl(path), {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  return res.text();
};

export const saveGeneration = (payload) => request('/qr/generate', { method: 'POST', body: JSON.stringify(payload) });
export const saveScan = (payload) => request('/qr/scan', { method: 'POST', body: JSON.stringify(payload) });
export const getStats = () => request('/qr/stats');
export const getHistory = (type = 'scans') => request(`/qr/${type}`);

export const isApiEnabled = () => Boolean(API_BASE_URL);
