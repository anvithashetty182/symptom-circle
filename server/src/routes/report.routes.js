const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Report = require('../models/Report');
const { sendSuccess } = require('../utils/response');

// Submit a report
router.post('/', protect, async (req, res, next) => {
  try {
    const { targetType, targetId, reason, description } = req.body;

    const modelRef = { post: 'Post', comment: 'Comment', user: 'User' }[targetType];
    if (!modelRef) return res.status(400).json({ success: false, message: 'Invalid target type' });

    // Prevent duplicate reports
    const existing = await Report.findOne({ reporter: req.user._id, targetId, targetType });
    if (existing) return res.status(409).json({ success: false, message: 'You have already reported this content' });

    const report = await Report.create({
      reporter: req.user._id,
      targetType,
      targetId,
      targetModelRef: modelRef,
      reason,
      description,
    });

    sendSuccess(res, { report }, 'Report submitted. Thank you for helping keep the community safe.', 201);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
