import api from './api';

function normalizeArray(response, key) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.[key])) return response[key];
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

const adminMatchmakingService = {
  // GET /api/admin/matchmaking/stats
  async getMatchmakingStats() {
    const res = await api.get('/api/admin/matchmaking/stats');
    return res?.stats ?? res?.data ?? res ?? {};
  },

  // GET /api/admin/likes?status=&search=&city=&gender=
  async getAdminLikes(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'all') params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    if (filters.city) params.set('city', filters.city);
    if (filters.gender) params.set('gender', filters.gender);
    const qs = params.toString();
    const res = await api.get(`/api/admin/likes${qs ? `?${qs}` : ''}`);
    return normalizeArray(res, 'likes');
  },

  // GET /api/admin/match-cases?status=&search=
  async getMatchCases(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'all') params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    const qs = params.toString();
    const res = await api.get(`/api/admin/match-cases${qs ? `?${qs}` : ''}`);
    return normalizeArray(res, 'cases');
  },

  // POST /api/admin/match-cases
  async createMatchCase({ userAId, userBId, sourceLikeId, priority = 'medium', notes = '' }) {
    return api.post('/api/admin/match-cases', { userAId, userBId, sourceLikeId, priority, notes });
  },

  // PATCH /api/admin/match-cases/:id/status
  async updateMatchCaseStatus(caseId, status) {
    return api.patch(`/api/admin/match-cases/${caseId}/status`, { status });
  },

  // PATCH /api/admin/match-cases/:id
  async updateMatchCase(caseId, data) {
    return api.patch(`/api/admin/match-cases/${caseId}`, data);
  },

  // POST /api/admin/match-cases/:id/notes
  async addMatchCaseNote(caseId, note) {
    return api.post(`/api/admin/match-cases/${caseId}/notes`, { matchCaseId: caseId, note });
  },

  // POST /api/admin/match-cases/:id/create-match
  async createManualMatchFromCase(caseId) {
    return api.post(`/api/admin/match-cases/${caseId}/create-match`, {});
  },
};

export default adminMatchmakingService;
