// Core API client — all HTTP requests go through here.
// Base URL is read from VITE_API_BASE_URL (set in .env.local).
// Bearer token is read from localStorage on every request.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

export const TOKEN_KEY = 'matchly_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    // Don't set Content-Type for FormData — browser sets it with boundary
    ...(!isFormData && { 'Content-Type': 'application/json' }),
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // Try to parse as JSON, fall back to plain text
  const contentType = response.headers.get('content-type') || '';
  let data;
  try {
    data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (typeof data === 'object' && data !== null ? data?.message || data?.error : data) ||
      `שגיאת שרת (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

const api = {
  get: (path, options) =>
    apiFetch(path, { method: 'GET', ...options }),

  post: (path, body, options) =>
    apiFetch(path, {
      method: 'POST',
      // Pass FormData directly (for file uploads), otherwise JSON-encode
      body: body instanceof FormData ? body : JSON.stringify(body),
      ...options,
    }),

  put: (path, body, options) =>
    apiFetch(path, { method: 'PUT', body: JSON.stringify(body), ...options }),

  patch: (path, body, options) =>
    apiFetch(path, { method: 'PATCH', body: JSON.stringify(body), ...options }),

  delete: (path, options) =>
    apiFetch(path, { method: 'DELETE', ...options }),
};

export default api;
