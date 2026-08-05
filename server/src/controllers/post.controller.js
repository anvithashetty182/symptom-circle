const postService = require('../services/post.service');
const { sendSuccess, sendPaginated } = require('../utils/response');

const createPost = async (req, res, next) => {
  try {
    const { post, emergencyDetected } = await postService.createPost(req.user._id, req.body);
    const message = emergencyDetected
      ? '⚠️ POST_CREATED_EMERGENCY_DETECTED'
      : 'Post created successfully';
    sendSuccess(res, { post, emergencyDetected }, message, 201);
  } catch (error) {
    next(error);
  }
};

const getPosts = async (req, res, next) => {
  try {
    const { posts, pagination } = await postService.getPosts(req.query);
    sendPaginated(res, { posts }, pagination, 'Posts retrieved');
  } catch (error) {
    next(error);
  }
};

const getPost = async (req, res, next) => {
  try {
    const post = await postService.getPostById(req.params.id, req.user?._id);
    sendSuccess(res, { post }, 'Post retrieved');
  } catch (error) {
    next(error);
  }
};

const votePost = async (req, res, next) => {
  try {
    const { voteType } = req.body;
    const result = await postService.votePost(req.params.id, req.user._id, voteType);
    sendSuccess(res, result, 'Vote recorded');
  } catch (error) {
    next(error);
  }
};

const deletePost = async (req, res, next) => {
  try {
    await postService.deletePost(req.params.id, req.user._id, req.user.role);
    sendSuccess(res, {}, 'Post deleted');
  } catch (error) {
    next(error);
  }
};

const getSavedPosts = async (req, res, next) => {
  try {
    const { posts, pagination } = await postService.getSavedPosts(req.user._id, req.query);
    sendPaginated(res, { posts }, pagination, 'Saved posts retrieved');
  } catch (error) {
    next(error);
  }
};

const toggleSave = async (req, res, next) => {
  try {
    const result = await postService.toggleSavedPost(req.user._id, req.params.id);
    sendSuccess(res, result, result.saved ? 'Post saved' : 'Post unsaved');
  } catch (error) {
    next(error);
  }
};

module.exports = { createPost, getPosts, getPost, votePost, deletePost, getSavedPosts, toggleSave };
