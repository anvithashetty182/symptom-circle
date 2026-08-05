const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const { detectEmergency } = require('../utils/emergencyDetector');
const { sendSuccess, sendPaginated } = require('../utils/response');
const { buildPaginationMeta, getPagination } = require('../utils/pagination');

const getComments = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const { skip } = getPagination(page, limit);

    const [comments, total] = await Promise.all([
      Comment.find({ post: postId, parentComment: null, isHidden: false })
        .populate('author', 'name avatar role')
        .populate({
          path: 'replies',
          match: { isHidden: false },
          populate: { path: 'author', select: 'name avatar role' },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Comment.countDocuments({ post: postId, parentComment: null, isHidden: false }),
    ]);

    // Anonymize
    const safeComments = comments.map((c) => {
      const obj = c.toObject({ virtuals: true });
      if (obj.isAnonymous) obj.author = { name: 'Anonymous', avatar: null };
      obj.replies = (obj.replies || []).map((r) => {
        if (r.isAnonymous) r.author = { name: 'Anonymous', avatar: null };
        return r;
      });
      return obj;
    });

    sendPaginated(res, { comments: safeComments }, buildPaginationMeta(total, parseInt(page), parseInt(limit)), 'Comments retrieved');
  } catch (error) {
    next(error);
  }
};

const createComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { content, isAnonymous = true, parentComment } = req.body;

    const post = await Post.findById(postId).select('author isAnonymous');
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const emergency = detectEmergency(content);

    const comment = await Comment.create({
      post: postId,
      author: req.user._id,
      content,
      isAnonymous,
      parentComment: parentComment || null,
      emergencyDetected: emergency.isEmergency,
    });

    // Update post comment count
    await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });

    // Update parent replies if threaded
    if (parentComment) {
      await Comment.findByIdAndUpdate(parentComment, { $push: { replies: comment._id } });
    }

    // Notify post author (non-blocking)
    if (post.author.toString() !== req.user._id.toString()) {
      Notification.create({
        recipient: post.author,
        sender: req.user._id,
        type: 'comment',
        title: 'New comment on your post',
        message: `Someone commented on your post.`,
        link: `/community/${postId}`,
      }).catch(() => {});
    }

    const populated = await comment.populate('author', 'name avatar role');
    const result = populated.toObject({ virtuals: true });
    if (result.isAnonymous) result.author = { name: 'Anonymous', avatar: null };

    sendSuccess(res, { comment: result, emergencyDetected: emergency.isEmergency }, 'Comment added', 201);
  } catch (error) {
    next(error);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const query = req.user.role === 'admin'
      ? { _id: req.params.commentId }
      : { _id: req.params.commentId, author: req.user._id };

    const comment = await Comment.findOneAndDelete(query);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    await Post.findByIdAndUpdate(comment.post, { $inc: { commentCount: -1 } });
    sendSuccess(res, {}, 'Comment deleted');
  } catch (error) {
    next(error);
  }
};

const voteComment = async (req, res, next) => {
  try {
    const { voteType } = req.body;
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    const userId = req.user._id.toString();
    const hasUpvoted = comment.upvotes.some((id) => id.toString() === userId);
    const hasDownvoted = comment.downvotes.some((id) => id.toString() === userId);

    if (voteType === 'upvote') {
      if (hasUpvoted) comment.upvotes.pull(req.user._id);
      else { comment.upvotes.push(req.user._id); if (hasDownvoted) comment.downvotes.pull(req.user._id); }
    } else {
      if (hasDownvoted) comment.downvotes.pull(req.user._id);
      else { comment.downvotes.push(req.user._id); if (hasUpvoted) comment.upvotes.pull(req.user._id); }
    }

    await comment.save();
    sendSuccess(res, { upvoteCount: comment.upvotes.length }, 'Vote recorded');
  } catch (error) {
    next(error);
  }
};

module.exports = { getComments, createComment, deleteComment, voteComment };
