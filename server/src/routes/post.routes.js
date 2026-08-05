const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth');
const {
  createPost, getPosts, getPost, votePost,
  deletePost, getSavedPosts, toggleSave,
} = require('../controllers/post.controller');

router.post('/', protect, createPost);
router.get('/', optionalAuth, getPosts);
router.get('/saved', protect, getSavedPosts);
router.get('/:id', optionalAuth, getPost);
router.post('/:id/vote', protect, votePost);
router.post('/:id/save', protect, toggleSave);
router.delete('/:id', protect, deletePost);

module.exports = router;
