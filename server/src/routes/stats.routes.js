const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Journal = require('../models/Journal');
const Post = require('../models/Post');
const { sendSuccess } = require('../utils/response');

// Public platform stats (no auth needed — for landing page)
router.get('/public', async (req, res, next) => {
  try {
    const [users, journeys, posts, recoveredJourneys, topSymptoms] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Journal.countDocuments({ isPublic: true }),
      Post.countDocuments({ isHidden: false }),
      Journal.countDocuments({ status: 'recovered', isPublic: true }),
      Journal.aggregate([
        { $match: { isPublic: true } },
        { $unwind: '$primarySymptoms' },
        { $group: { _id: '$primarySymptoms', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
    ]);

    sendSuccess(res, {
      users,
      journeys,
      posts,
      recoveredJourneys,
      topSymptoms: topSymptoms.map((s) => ({ symptom: s._id, count: s.count })),
    }, 'Platform stats');
  } catch (error) {
    next(error);
  }
});

// Recent public recovery stories
router.get('/recovery-stories', async (req, res, next) => {
  try {
    const stories = await Journal.find({
      isPublic: true,
      isAnonymous: true,
      status: 'recovered',
    })
      .sort({ updatedAt: -1 })
      .limit(6)
      .select('primarySymptoms status entries.title entries.type updatedAt');

    sendSuccess(res, { stories }, 'Recovery stories');
  } catch (error) {
    next(error);
  }
});

module.exports = router;
