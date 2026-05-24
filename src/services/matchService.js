// Match & like service — wraps POST /api/likes and GET|DELETE /api/matches/*.

import api from './api';

const matchService = {
  // POST /api/likes → like is queued for admin/shadchan review
  // type: "like" | "superlike" | "pass"
  async like(targetUserId, type) {
    return api.post('/api/likes', { toUserId: targetUserId, type });
  },

  // GET /api/matches → array of match objects
  // Expected shape per match:
  //   { id, isActive, lastMessageAt, otherUser: { id, name, age, city, mainPhotoUrl, ... } }
  // If your backend returns userAId/userBId instead of otherUser, adapt matchService.getMatches.
  async getMatches() {
    return api.get('/api/matches');
  },

  // DELETE /api/matches/:id — unmatch / deactivate
  async deleteMatch(matchId) {
    return api.delete(`/api/matches/${matchId}`);
  },
};

export default matchService;
