// Authentication service — wraps POST /api/auth/* endpoints.
// Sets/clears the localStorage token on login/logout.

import api, { setToken, removeToken } from './api';

const authService = {
  // POST /api/auth/register → { token, user }
  // Accepts a full payload object: { name, email, phone, password, birthDate, gender, city, region }
  async register(payload) {
    console.log('REGISTER PAYLOAD:', payload);
    const data = await api.post('/api/auth/register', payload);
    if (data.token) setToken(data.token);
    return data; // { token, user }
  },

  // POST /api/auth/login → { token, user }
  async login(email, password) {
    const data = await api.post('/api/auth/login', { email, password });
    if (data.token) setToken(data.token);
    return data; // { token, user }
  },

  // POST /api/auth/logout — best-effort; always clears local token
  async logout() {
    try {
      await api.post('/api/auth/logout', {});
    } catch {
      // Server error on logout is non-fatal
    } finally {
      removeToken();
    }
  },

  // GET /api/auth/me → { id, email, role, ... }
  async me() {
    return api.get('/api/auth/me');
  },
};

export default authService;
