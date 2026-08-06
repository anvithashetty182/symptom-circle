const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const DoctorReview = require('../models/DoctorReview');
const Journal = require('../models/Journal');
const Doctor = require('../models/Doctor');
const Notification = require('../models/Notification');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

// ── Patient: Request review on a journal ──
router.post('/request', protect, async (req, res, next) => {
  try {
    const { journalId, patientNote } = req.body;
    if (!journalId) return res.status(400).json({ success: false, message: 'journalId is required' });

    const journal = await Journal.findOne({ _id: journalId, user: req.user._id });
    if (!journal) return res.status(404).json({ success: false, message: 'Journal not found or not yours' });

    // Prevent duplicate pending reviews
    const existing = await DoctorReview.findOne({ journal: journalId, status: 'pending' });
    if (existing) return res.status(409).json({ success: false, message: 'A review is already pending for this journal' });

    const review = await DoctorReview.create({
      journal: journalId,
      patient: req.user._id,
      patientNote: patientNote || '',
    });

    // Update journal reviewStatus
    journal.reviewStatus = 'pending';
    await journal.save();

    // Notify all verified doctors
    const doctors = await Doctor.find({ verificationStatus: 'approved', isActive: true }).select('user');
    const notifications = doctors.map((d) => ({
      recipient: d.user,
      sender: req.user._id,
      type: 'journal_review_requested',
      title: 'New Journal Review Request',
      message: `A patient has requested a review on their health journal.`,
      link: `/doctor-dashboard`,
      data: { reviewId: review._id, journalId },
    }));
    if (notifications.length > 0) await Notification.insertMany(notifications);

    sendSuccess(res, { review }, 'Review request submitted', 201);
  } catch (error) {
    next(error);
  }
});

// ── Patient: Get my review history ──
router.get('/my-reviews', protect, async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { skip } = getPagination(page, limit);

    const query = { patient: req.user._id };
    const [reviews, total] = await Promise.all([
      DoctorReview.find(query)
        .populate('doctor', 'name avatar role')
        .populate('journal', 'title status primarySymptoms')
        .sort({ createdAt: -1 })
        .skip(skip).limit(parseInt(limit)),
      DoctorReview.countDocuments(query),
    ]);

    sendPaginated(res, { reviews }, buildPaginationMeta(total, parseInt(page), parseInt(limit)), 'Your reviews');
  } catch (error) {
    next(error);
  }
});

// ── Doctor: Get pending reviews ──
router.get('/pending', protect, authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { skip } = getPagination(page, limit);

    const query = { status: 'pending' };
    const [reviews, total] = await Promise.all([
      DoctorReview.find(query)
        .populate('patient', 'name avatar')
        .populate('journal', 'title status primarySymptoms entries isAnonymous')
        .sort({ createdAt: -1 })
        .skip(skip).limit(parseInt(limit)),
      DoctorReview.countDocuments(query),
    ]);

    sendPaginated(res, { reviews }, buildPaginationMeta(total, parseInt(page), parseInt(limit)), 'Pending reviews');
  } catch (error) {
    next(error);
  }
});

// ── Doctor: Get reviews they've submitted ──
router.get('/doctor-reviews', protect, authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { skip } = getPagination(page, limit);

    const query = { doctor: req.user._id, status: { $in: ['reviewed', 'closed'] } };
    const [reviews, total] = await Promise.all([
      DoctorReview.find(query)
        .populate('patient', 'name avatar')
        .populate('journal', 'title status primarySymptoms')
        .sort({ reviewedAt: -1 })
        .skip(skip).limit(parseInt(limit)),
      DoctorReview.countDocuments(query),
    ]);

    sendPaginated(res, { reviews }, buildPaginationMeta(total, parseInt(page), parseInt(limit)), 'Your completed reviews');
  } catch (error) {
    next(error);
  }
});

// ── Doctor: Submit review ──
router.patch('/:id/submit', protect, authorize('doctor', 'admin'), async (req, res, next) => {
  try {
    const review = await DoctorReview.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (review.status !== 'pending') return res.status(400).json({ success: false, message: 'Review is not pending' });

    const { educationalNotes, suggestedNextSteps, recommendedSpecialistType, safetyWarnings } = req.body;

    review.doctor = req.user._id;
    review.educationalNotes = educationalNotes || '';
    review.suggestedNextSteps = suggestedNextSteps || [];
    review.recommendedSpecialistType = recommendedSpecialistType || '';
    review.safetyWarnings = safetyWarnings || [];
    review.status = 'reviewed';
    review.reviewedAt = new Date();
    await review.save();

    // Update journal
    await Journal.findByIdAndUpdate(review.journal, { reviewStatus: 'reviewed' });

    // Notify patient
    await Notification.create({
      recipient: review.patient,
      sender: req.user._id,
      type: 'journal_reviewed',
      title: 'Journal Review Complete',
      message: 'A verified doctor has reviewed your health journal.',
      link: `/journals/${review.journal}`,
      data: { reviewId: review._id },
    });

    sendSuccess(res, { review }, 'Review submitted');
  } catch (error) {
    next(error);
  }
});

// ── Patient: Close review ──
router.patch('/:id/close', protect, async (req, res, next) => {
  try {
    const review = await DoctorReview.findOne({ _id: req.params.id, patient: req.user._id });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });

    review.status = 'closed';
    await review.save();

    await Journal.findByIdAndUpdate(review.journal, { reviewStatus: 'closed' });

    sendSuccess(res, { review }, 'Review closed');
  } catch (error) {
    next(error);
  }
});

// ── Get review for a specific journal ──
router.get('/journal/:journalId', protect, async (req, res, next) => {
  try {
    const reviews = await DoctorReview.find({ journal: req.params.journalId })
      .populate('doctor', 'name avatar role')
      .sort({ createdAt: -1 });
    sendSuccess(res, { reviews }, 'Journal reviews');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
