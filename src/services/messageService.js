// Message service — wraps GET|POST /api/matches/:matchId/messages.

import api from './api';

const messageService = {
  // GET /api/matches/:matchId/messages → array of messages
  // Expected shape: { id, matchId, senderId, text, isRead, createdAt }
  async getMessages(matchId) {
    return api.get(`/api/matches/${matchId}/messages`);
  },

  // POST /api/matches/:matchId/messages → created message
  async sendMessage(matchId, text) {
    return api.post(`/api/matches/${matchId}/messages`, { text });
  },
};

export default messageService;
