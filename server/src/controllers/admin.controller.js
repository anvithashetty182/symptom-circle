const User = require('../models/User');
const Journal = require('../models/Journal');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Report = require('../models/Report');
const Doctor = require('../models/Doctor');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

// ────── User Stats ──────
const getStats = async (req, res, next) => {
  try {
    const [userCount, journalCount, postCount, commentCount, recoveredCount] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Journal.countDocuments({ isPublic: true }),
      Post.countDocuments({ isHidden: false }),
      Comment.countDocuments({ isHidden: false }),
      Journal.countDocuments({ status: 'recovered', isPublic: true }),
    ]);

    sendSuccess(res, {
      users: userCount,
      journeys: journalCount,
      posts: postCount,
      comments: commentCount,
      recoveredJourneys: recoveredCount,
    }, 'Admin stats');
  } catch (error) {
    next(error);
  }
};

// ────── User Management ──────
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const { skip } = getPagination(page, limit);

    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit))
        .select('-password -refreshToken -emailVerificationToken -passwordResetToken'),
      User.countDocuments(query),
    ]);

    sendPaginated(res, { users }, buildPaginationMeta(total, parseInt(page), parseInt(limit)), 'Users retrieved');
  } catch (error) {
    next(error);
  }
};

const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });
    sendSuccess(res, { isActive: user.isActive }, `User ${user.isActive ? 'activated' : 'deactivated'}`);
  } catch (error) {
    next(error);
  }
};

// ────── Doctor Verification ──────
const getPendingDoctors = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { skip } = getPagination(page, limit);

    const [doctors, total] = await Promise.all([
      Doctor.find({ verificationStatus: 'pending' })
        .populate('user', 'name email avatar')
        .skip(skip).limit(parseInt(limit))
        .sort({ createdAt: -1 }),
      Doctor.countDocuments({ verificationStatus: 'pending' }),
    ]);

    sendPaginated(res, { doctors }, buildPaginationMeta(total, parseInt(page), parseInt(limit)), 'Pending doctors');
  } catch (error) {
    next(error);
  }
};

const verifyDoctor = async (req, res, next) => {
  try {
    const { action, reason } = req.body; // action: 'approve' | 'reject'
    const doctor = await Doctor.findById(req.params.doctorId).populate('user');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    if (action === 'approve') {
      doctor.verificationStatus = 'approved';
      doctor.verifiedBy = req.user._id;
      doctor.verifiedAt = new Date();
      doctor.isActive = true;
      await User.findByIdAndUpdate(doctor.user._id, { role: 'doctor' });
    } else if (action === 'reject') {
      doctor.verificationStatus = 'rejected';
      doctor.rejectionReason = reason || '';
    }

    await doctor.save();
    sendSuccess(res, { doctor }, `Doctor ${action}d`);
  } catch (error) {
    next(error);
  }
};

// ────── Reports Moderation ──────
const getReports = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status = 'pending' } = req.query;
    const { skip } = getPagination(page, limit);

    const [reports, total] = await Promise.all([
      Report.find({ status })
        .populate('reporter', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip).limit(parseInt(limit)),
      Report.countDocuments({ status }),
    ]);

    sendPaginated(res, { reports }, buildPaginationMeta(total, parseInt(page), parseInt(limit)), 'Reports retrieved');
  } catch (error) {
    next(error);
  }
};

const resolveReport = async (req, res, next) => {
  try {
    const { action, note } = req.body; // action: 'resolve' | 'dismiss' | 'hide_content'
    const report = await Report.findById(req.params.reportId);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.status = action === 'dismiss' ? 'dismissed' : 'resolved';
    report.reviewedBy = req.user._id;
    report.reviewedAt = new Date();
    report.adminNote = note || '';
    await report.save();

    // Hide content if requested
    if (action === 'hide_content') {
      if (report.targetType === 'post') {
        await Post.findByIdAndUpdate(report.targetId, { isHidden: true });
      } else if (report.targetType === 'comment') {
        await Comment.findByIdAndUpdate(report.targetId, { isHidden: true });
      }
    }

    sendSuccess(res, { report }, 'Report resolved');
  } catch (error) {
    next(error);
  }
};

// ────── Platform Analytics ──────
const getAnalytics = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [newUsers, newPosts, newJournals, topSymptoms] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Post.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Journal.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Journal.aggregate([
        { $match: { isPublic: true } },
        { $unwind: '$primarySymptoms' },
        { $group: { _id: '$primarySymptoms', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    sendSuccess(res, {
      last30Days: { newUsers, newPosts, newJournals },
      topSymptoms,
    }, 'Analytics retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getUsers, toggleUserStatus, getPendingDoctors, verifyDoctor, getReports, resolveReport, getAnalytics };
