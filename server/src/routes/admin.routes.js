const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getStats, getUsers, toggleUserStatus, getPendingDoctors, verifyDoctor, getReports, resolveReport, getAnalytics } = require('../controllers/admin.controller');

// All admin routes require admin role
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/analytics', getAnalytics);
router.get('/users', getUsers);
router.patch('/users/:userId/toggle-status', toggleUserStatus);
router.get('/doctors/pending', getPendingDoctors);
router.patch('/doctors/:doctorId/verify', verifyDoctor);
router.get('/reports', getReports);
router.patch('/reports/:reportId/resolve', resolveReport);

module.exports = router;
