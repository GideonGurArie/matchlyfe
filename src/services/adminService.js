import api from './api';

const adminService = {
  // GET /api/admin/likes?status=&search=&city=&gender=
  async getAdminLikes(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'all') params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    if (filters.city) params.set('city', filters.city);
    if (filters.gender) params.set('gender', filters.gender);
    const qs = params.toString();
    return api.get(`/api/admin/likes${qs ? `?${qs}` : ''}`);
  },

  // PATCH /api/admin/likes/:id/status
  async updateLikeStatus(likeId, status) {
    return api.patch(`/api/admin/likes/${likeId}/status`, { status });
  },

  // POST /api/admin/manual-matches
  async createManualMatch(userAId, userBId, sourceLikeId) {
    return api.post('/api/admin/manual-matches', { userAId, userBId, sourceLikeId });
  },

  // POST /api/admin/notes
  async createAdminNote(likeId, note) {
    return api.post('/api/admin/notes', { likeId, note });
  },
};

export default adminService;
