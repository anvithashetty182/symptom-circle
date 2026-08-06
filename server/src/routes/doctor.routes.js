const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect, authorize } = require('../middleware/auth');
const Doctor = require('../models/Doctor');
const DoctorReview = require('../models/DoctorReview');
const Post = require('../models/Post');
const Journal = require('../models/Journal');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');
const { uploadImage } = require('../config/cloudinary');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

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

// Update doctor profile
router.put('/profile', protect, authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const allowedFields = ['specialty', 'bio', 'institution', 'yearsOfExperience', 'qualification', 'languages', 'consultationMode', 'availability'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      updates,
      { new: true, runValidators: true }
    ).populate('user', 'name email avatar');

    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    sendSuccess(res, { doctor }, 'Doctor profile updated');
  } catch (error) {
    next(error);
  }
});

// Upload verification certificate
router.post('/certificate', protect, authorize('doctor', 'admin'), upload.single('certificate'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file provided' });

    const result = await uploadImage(req.file.buffer, 'symptom-circle/certificates');
    const doctor = await Doctor.findOneAndUpdate(
      { user: req.user._id },
      { certificateDocument: { url: result.secure_url, publicId: result.public_id } },
      { new: true }
    );

    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    sendSuccess(res, { doctor }, 'Certificate uploaded');
  } catch (error) {
    next(error);
  }
});

// Doctor dashboard stats
router.get('/dashboard-stats', protect, authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const [pendingReviews, completedReviews, totalJournals, recentPosts] = await Promise.all([
      DoctorReview.countDocuments({ status: 'pending' }),
      DoctorReview.countDocuments({ doctor: req.user._id, status: { $in: ['reviewed', 'closed'] } }),
      Journal.countDocuments({ reviewStatus: { $ne: 'none' } }),
      Post.countDocuments({ createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
    ]);

    // Trending symptoms from recent journals
    const trendingSymptoms = await Journal.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      { $unwind: '$primarySymptoms' },
      { $group: { _id: '$primarySymptoms', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    sendSuccess(res, {
      stats: { pendingReviews, completedReviews, totalJournals, recentPosts },
      trendingSymptoms: trendingSymptoms.map((s) => ({ symptom: s._id, count: s.count })),
    }, 'Doctor dashboard stats');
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
