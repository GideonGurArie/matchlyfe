// User/profile service — wraps GET|PUT /api/users/* endpoints.

import api, { getToken } from './api';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const userService = {
  // GET /api/users/me → full profile object (includes onboardingComplete)
  async getMe() {
    return api.get('/api/users/me');
  },

  // PUT /api/users/me → updated profile
  async updateMe(profileData) {
    return api.put('/api/users/me', profileData);
  },

  // POST /api/users/onboarding → creates profile after registration
  async completeOnboarding(profileData) {
    return api.post('/api/users/onboarding', profileData);
  },

  // POST /api/users/photos (multipart) → { url: "https://..." }
  // Uses direct fetch so the Authorization header is always explicit.
  async uploadPhoto(file) {
    const token = getToken();
    console.log('UPLOAD TOKEN EXISTS:', Boolean(token));

    if (!token) {
      const err = new Error('יש להתחבר כדי להעלות תמונה');
      err.status = 401;
      err.redirectToLogin = true;
      throw err;
    }

    const formData = new FormData();
    formData.append('photo', file);

    const response = await fetch(`${BASE_URL}/api/users/photos`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        // Do NOT set Content-Type — browser sets multipart/form-data + boundary
      },
      body: formData,
    });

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
  },

  // GET /api/users/:id → another user's public profile
  async getUserById(userId) {
    return api.get(`/api/users/${userId}`);
  },
};

export default userService;
