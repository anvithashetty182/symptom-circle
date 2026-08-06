import api from './axios';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  getMe: () => api.get('/auth/me'),
};

export const usersApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadAvatar: (formData) => api.put('/users/profile/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  changePassword: (data) => api.put('/users/password', data),
  getPublicProfile: (userId) => api.get(`/users/${userId}`),
};

export const doctorsApi = {
  apply: (data) => api.post('/doctors/apply', data),
  getMe: () => api.get('/doctors/me'),
  updateProfile: (data) => api.put('/doctors/profile', data),
  uploadCertificate: (formData) => api.post('/doctors/certificate', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getDashboardStats: () => api.get('/doctors/dashboard-stats'),
  getVerifiedDoctors: (params) => api.get('/doctors', { params }),
};

export const reviewsApi = {
  requestReview: (data) => api.post('/reviews/request', data),
  getMyReviews: (params) => api.get('/reviews/my-reviews', { params }),
  getPendingReviews: (params) => api.get('/reviews/pending', { params }),
  getDoctorReviews: (params) => api.get('/reviews/doctor-reviews', { params }),
  submitReview: (id, data) => api.patch(`/reviews/${id}/submit`, data),
  closeReview: (id) => api.patch(`/reviews/${id}/close`),
  getJournalReviews: (journalId) => api.get(`/reviews/journal/${journalId}`),
};

export const journalsApi = {
  create: (data) => api.post('/journals', data),
  getAll: (params) => api.get('/journals', { params }),
  getById: (id) => api.get(`/journals/${id}`),
  update: (id, data) => api.put(`/journals/${id}`, data),
  delete: (id) => api.delete(`/journals/${id}`),
  addEntry: (id, data) => api.post(`/journals/${id}/entries`, data),
  removeEntry: (id, entryId) => api.delete(`/journals/${id}/entries/${entryId}`),
  getSimilar: (id, params) => api.get(`/journals/${id}/similar`, { params }),
};

export const postsApi = {
  create: (data) => api.post('/posts', data),
  getAll: (params) => api.get('/posts', { params }),
  getById: (id) => api.get(`/posts/${id}`),
  vote: (id, voteType) => api.post(`/posts/${id}/vote`, { voteType }),
  delete: (id) => api.delete(`/posts/${id}`),
  getSaved: (params) => api.get('/posts/saved', { params }),
  toggleSave: (id) => api.post(`/posts/${id}/save`),
};

export const commentsApi = {
  getByPost: (postId, params) => api.get(`/posts/${postId}/comments`, { params }),
  create: (postId, data) => api.post(`/posts/${postId}/comments`, data),
  delete: (postId, commentId) => api.delete(`/posts/${postId}/comments/${commentId}`),
  vote: (postId, commentId, voteType) => api.post(`/posts/${postId}/comments/${commentId}/vote`, { voteType }),
};

export const aiApi = {
  search: (data) => api.post('/ai/search', data),
  getJourneySummary: (journalId) => api.get(`/ai/summary/${journalId}`),
  getPatterns: (params) => api.get('/ai/patterns', { params }),
  checkEmergency: (text) => api.post('/ai/emergency-check', { text }),
};

export const statsApi = {
  getPublic: () => api.get('/stats/public'),
  getRecoveryStories: () => api.get('/stats/recovery-stories'),
};

export const notificationsApi = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/mark-all-read'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export const reportsApi = {
  submit: (data) => api.post('/reports', data),
};

export const adminApi = {
  getStats: () => api.get('/admin/stats'),
  getAnalytics: () => api.get('/admin/analytics'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (userId) => api.patch(`/admin/users/${userId}/toggle-status`),
  getPendingDoctors: (params) => api.get('/admin/doctors/pending', { params }),
  verifyDoctor: (doctorId, data) => api.patch(`/admin/doctors/${doctorId}/verify`, data),
  getReports: (params) => api.get('/admin/reports', { params }),
  resolveReport: (reportId, data) => api.patch(`/admin/reports/${reportId}/resolve`, data),
};
