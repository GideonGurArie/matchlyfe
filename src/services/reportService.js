// Report & block service — user safety + admin moderation endpoints.

import api from './api';

const reportService = {
  // POST /api/reports — user reports another user
  async createReport(reportedUserId, reason, description) {
    return api.post('/api/reports', { reportedUserId, reason, description });
  },

  // POST /api/blocks — block a user (backend should also deactivate the match)
  async blockUser(blockedUserId) {
    return api.post('/api/blocks', { blockedUserId });
  },

  // --- Admin-only endpoints ---

  // GET /api/admin/reports → all reports (admin only)
  async getAllReports() {
    return api.get('/api/admin/reports');
  },

  // PATCH /api/admin/reports/:id → update report status
  async updateReportStatus(reportId, status) {
    return api.patch(`/api/admin/reports/${reportId}`, { status });
  },

  // PATCH /api/admin/users/:id/status → hide/ban/restore a user
  async updateUserStatus(userId, updates) {
    return api.patch(`/api/admin/users/${userId}/status`, updates);
  },

  // GET /api/admin/users → all users (admin only)
  async getAllUsers() {
    return api.get('/api/admin/users');
  },
};

export default reportService;
