import api from './api';

const likesService = {
  // POST /api/likes
  async createLike(toUserId, type = 'like') {
    return api.post('/api/likes', { toUserId, type });
  },

  // GET /api/likes/me → array of like objects with likedUser embedded
  async getMyLikes() {
    return api.get('/api/likes/me');
  },

  // DELETE /api/likes/:id
  async deleteMyLike(likeId) {
    return api.delete(`/api/likes/${likeId}`);
  },
};

export default likesService;
