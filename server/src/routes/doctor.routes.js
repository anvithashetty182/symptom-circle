const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Doctor = require('../models/Doctor');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

// Apply for doctor verification
router.post('/apply', protect, async (req, res, next) => {
  try {
    const existing = await Doctor.findOne({ user: req.user._id });
    if (existing) return res.status(409).json({ success: false, message: 'Application already submitted' });

    const doctor = await Doctor.create({ user: req.user._id, ...req.body });
    sendSuccess(res, { doctor }, 'Doctor application submitted for review', 201);
  } catch (error) {
    next(error);
  }
});

// Get own doctor profile
router.get('/me', protect, authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id }).populate('user', 'name email avatar');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    sendSuccess(res, { doctor }, 'Doctor profile retrieved');
  } catch (error) {
    next(error);
  }
});

// Get verified doctors list (public)
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, specialty } = req.query;
    const { skip } = getPagination(page, limit);

    const query = { verificationStatus: 'approved', isActive: true };
    if (specialty) query.specialty = { $regex: specialty, $options: 'i' };

    const [doctors, total] = await Promise.all([
      Doctor.find(query)
        .populate('user', 'name avatar')
        .skip(skip).limit(parseInt(limit))
        .sort({ verifiedAt: -1 }),
      Doctor.countDocuments(query),
    ]);

    sendPaginated(res, { doctors }, buildPaginationMeta(total, parseInt(page), parseInt(limit)), 'Verified doctors');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
