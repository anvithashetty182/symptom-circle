const express = require('express');
const router = express.Router({ mergeParams: true });
const { protect, optionalAuth } = require('../middleware/auth');
const { getComments, createComment, deleteComment, voteComment } = require('../controllers/comment.controller');

// /api/v1/posts/:postId/comments
router.get('/', optionalAuth, getComments);
router.post('/', protect, createComment);
router.delete('/:commentId', protect, deleteComment);
router.post('/:commentId/vote', protect, voteComment);

module.exports = router;
