const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendSuccess } = require('../utils/response');

// Get user profile
router.get('/profile', protect, async (req, res, next) => {
  try {
    sendSuccess(res, { user: req.user }, 'Profile retrieved');
  } catch (error) {
    next(error);
  }
});

// Update profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const allowedFields = ['name', 'bio', 'location', 'age', 'gender', 'privacySettings', 'notificationPreferences', 'onboardingCompleted'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true })
      .select('-password -refreshToken');

    sendSuccess(res, { user }, 'Profile updated');
  } catch (error) {
    next(error);
  }
});

// Change password
router.put('/password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    user.refreshToken = null; // Invalidate all sessions
    await user.save();

    sendSuccess(res, {}, 'Password changed. Please log in again.');
  } catch (error) {
    next(error);
  }
});

// Get public user profile
router.get('/:userId', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select('name avatar bio role createdAt');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    sendSuccess(res, { user }, 'User profile retrieved');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
