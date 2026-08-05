const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    journal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journal',
    },
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      maxlength: [300, 'Title cannot exceed 300 characters'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      maxlength: [10000, 'Content cannot exceed 10,000 characters'],
    },
    symptoms: [{ type: String, trim: true }],
    tags: [{ type: String, lowercase: true, trim: true }],
    category: {
      type: String,
      enum: [
        'symptom_question', 'recovery_story', 'doctor_experience',
        'treatment_experience', 'seeking_similar', 'general',
      ],
      default: 'general',
    },
    isAnonymous: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['active', 'managing', 'recovered', 'chronic', 'ongoing', 'unknown'],
      default: 'unknown',
    },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    commentCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    images: [{ url: String, publicId: String, caption: String }],
    isFeatured: { type: Boolean, default: false },
    isReported: { type: Boolean, default: false },
    reportCount: { type: Number, default: 0 },
    isHidden: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    embedding: [{ type: Number }],
    embeddingUpdatedAt: { type: Date },
    emergencyDetected: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
postSchema.index({ author: 1 });
postSchema.index({ symptoms: 1 });
postSchema.index({ tags: 1 });
postSchema.index({ category: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ isFeatured: -1, createdAt: -1 });
postSchema.index({ isHidden: 1, isReported: 1 });
postSchema.index({ 'upvotes': 1 });

// Virtual: vote score
postSchema.virtual('voteScore').get(function () {
  return (this.upvotes ? this.upvotes.length : 0) - (this.downvotes ? this.downvotes.length : 0);
});

// Virtual: upvote count
postSchema.virtual('upvoteCount').get(function () {
  return this.upvotes ? this.upvotes.length : 0;
});

module.exports = mongoose.model('Post', postSchema);
