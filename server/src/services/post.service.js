/**
 * Post Service — community posts with voting, search, filtering
 */

const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { detectEmergency } = require('../utils/emergencyDetector');
const { generateEmbedding } = require('./ai/aiProvider');
const { getPagination, buildPaginationMeta, buildSortOptions } = require('../utils/pagination');
const logger = require('../utils/logger');

/**
 * Create a community post
 */
const createPost = async (userId, postData) => {
  // Emergency check on content
  const emergencyCheck = detectEmergency(postData.content + ' ' + (postData.title || ''));

  const post = await Post.create({
    author: userId,
    ...postData,
    emergencyDetected: emergencyCheck.isEmergency,
  });

  // Generate embedding asynchronously
  if (postData.symptoms?.length || postData.content) {
    const text = `${postData.symptoms?.join(', ')} ${postData.content}`;
    generateEmbedding(text)
      .then((embedding) => Post.findByIdAndUpdate(post._id, { embedding, embeddingUpdatedAt: new Date() }))
      .catch(() => {});
  }

  return { post, emergencyDetected: emergencyCheck.isEmergency };
};

/**
 * Get posts with filtering, sorting, pagination
 */
const getPosts = async ({ page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc', category, status, search, tags } = {}) => {
  const { skip } = getPagination(page, limit);
  const query = { isHidden: false };

  if (category) query.category = category;
  if (status && status !== 'all') query.status = status;
  if (tags) query.tags = { $in: Array.isArray(tags) ? tags : [tags] };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
      { symptoms: { $in: [new RegExp(search, 'i')] } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  const sortOptions = buildSortOptions(sortBy, sortOrder);

  const [posts, total] = await Promise.all([
    Post.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('author', 'name avatar role')
      .select('-embedding')
      .lean(),
    Post.countDocuments(query),
  ]);

  // Anonymize if needed
  const safePosts = posts.map((post) => {
    if (post.isAnonymous) {
      post.author = { _id: post.author?._id, name: 'Anonymous', avatar: null };
    }
    return post;
  });

  return {
    posts: safePosts,
    pagination: buildPaginationMeta(total, parseInt(page), parseInt(limit)),
  };
};

/**
 * Get single post by ID
 */
const getPostById = async (postId, userId) => {
  const post = await Post.findById(postId)
    .populate('author', 'name avatar role')
    .select('-embedding');

  if (!post || post.isHidden) {
    const error = new Error('Post not found');
    error.statusCode = 404;
    throw error;
  }

  Post.findByIdAndUpdate(postId, { $inc: { viewCount: 1 } }).catch(() => {});

  const postObj = post.toObject({ virtuals: true });

  if (postObj.isAnonymous) {
    postObj.author = { _id: postObj.author?._id, name: 'Anonymous', avatar: null };
  }

  // Add user voting context
  if (userId) {
    postObj.userUpvoted = post.upvotes.some((id) => id.toString() === userId.toString());
    postObj.userDownvoted = post.downvotes.some((id) => id.toString() === userId.toString());
    postObj.isOwner = post.author._id?.toString() === userId.toString();
  }

  return postObj;
};

/**
 * Vote on a post
 */
const votePost = async (postId, userId, voteType) => {
  const post = await Post.findById(postId);

  if (!post || post.isHidden) {
    const error = new Error('Post not found');
    error.statusCode = 404;
    throw error;
  }

  const userIdStr = userId.toString();
  const hasUpvoted = post.upvotes.some((id) => id.toString() === userIdStr);
  const hasDownvoted = post.downvotes.some((id) => id.toString() === userIdStr);

  if (voteType === 'upvote') {
    if (hasUpvoted) {
      post.upvotes.pull(userId);
    } else {
      post.upvotes.push(userId);
      if (hasDownvoted) post.downvotes.pull(userId);
    }
  } else if (voteType === 'downvote') {
    if (hasDownvoted) {
      post.downvotes.pull(userId);
    } else {
      post.downvotes.push(userId);
      if (hasUpvoted) post.upvotes.pull(userId);
    }
  }

  await post.save();

  return {
    upvoteCount: post.upvotes.length,
    downvoteCount: post.downvotes.length,
    userUpvoted: post.upvotes.some((id) => id.toString() === userIdStr),
    userDownvoted: post.downvotes.some((id) => id.toString() === userIdStr),
  };
};

/**
 * Delete a post (owner or admin)
 */
const deletePost = async (postId, userId, userRole) => {
  const query = userRole === 'admin' ? { _id: postId } : { _id: postId, author: userId };
  const post = await Post.findOneAndDelete(query);

  if (!post) {
    const error = new Error('Post not found or access denied');
    error.statusCode = 404;
    throw error;
  }

  await Comment.deleteMany({ post: postId });
  return post;
};

/**
 * Get saved posts for a user
 */
const getSavedPosts = async (userId, { page = 1, limit = 20 } = {}) => {
  const { skip } = getPagination(page, limit);
  const user = await User.findById(userId).select('savedPosts');

  const [posts, total] = await Promise.all([
    Post.find({ _id: { $in: user.savedPosts }, isHidden: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('author', 'name avatar')
      .select('-embedding'),
    Post.countDocuments({ _id: { $in: user.savedPosts }, isHidden: false }),
  ]);

  return { posts, pagination: buildPaginationMeta(total, parseInt(page), parseInt(limit)) };
};

/**
 * Toggle saved post
 */
const toggleSavedPost = async (userId, postId) => {
  const user = await User.findById(userId).select('savedPosts');
  const isSaved = user.savedPosts.some((id) => id.toString() === postId.toString());

  if (isSaved) {
    user.savedPosts.pull(postId);
  } else {
    user.savedPosts.push(postId);
  }

  await user.save({ validateBeforeSave: false });
  return { saved: !isSaved };
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  votePost,
  deletePost,
  getSavedPosts,
  toggleSavedPost,
};
