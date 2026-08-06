const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Notification = require('../models/Notification');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

// Get user notifications
router.get('/', protect, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, unreadOnly } = req.query;
    const { skip } = getPagination(page, limit);

    const query = { recipient: req.user._id };
    if (unreadOnly === 'true') query.isRead = false;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .populate('sender', 'name avatar'),
      Notification.countDocuments(query),
      Notification.countDocuments({ recipient: req.user._id, isRead: false }),
    ]);

    sendPaginated(
      res,
      { notifications, unreadCount },
      buildPaginationMeta(total, parseInt(page), parseInt(limit)),
      'Notifications retrieved'
    );
  } catch (error) {
    next(error);
  }
});

// Mark ALL as read — must be defined BEFORE /:id/read to avoid param collision
router.patch('/mark-all-read', protect, async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
    sendSuccess(res, {}, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
});

// Mark single notification as read
router.patch('/:id/read', protect, async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { isRead: true }
    );
    sendSuccess(res, {}, 'Notification marked as read');
  } catch (error) {
    next(error);
  }
});

// Delete a notification
router.delete('/:id', protect, async (req, res, next) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
    sendSuccess(res, {}, 'Notification deleted');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
