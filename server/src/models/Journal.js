const mongoose = require('mongoose');

const symptomEntrySchema = new mongoose.Schema({
  symptom: {
    type: String,
    required: true,
    trim: true,
  },
  severity: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
  },
  duration: { type: String, default: '' },
  bodyLocation: { type: String, default: '' },
  triggers: [{ type: String }],
  notes: { type: String, default: '' },
  recordedAt: { type: Date, default: Date.now },
}, { _id: true });

const journalEntrySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['symptom', 'doctor_visit', 'test', 'diagnosis', 'treatment', 'recovery', 'note'],
    required: true,
  },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  symptoms: [symptomEntrySchema],
  date: { type: Date, default: Date.now },
  doctorName: { type: String, default: '' },
  facility: { type: String, default: '' },
  testResults: { type: String, default: '' },
  diagnosis: { type: String, default: '' },
  medications: [{ name: String, dosage: String, frequency: String }],
  images: [{ url: String, publicId: String, caption: String }],
  mood: { type: Number, min: 1, max: 5 },
  isPrivate: { type: Boolean, default: true },
}, { _id: true, timestamps: true });

const journalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Journal title is required'],
      trim: true,
      maxlength: 200,
    },
    primarySymptoms: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['active', 'managing', 'recovered', 'chronic', 'ongoing'],
      default: 'active',
    },
    isPublic: { type: Boolean, default: false },
    isAnonymous: { type: Boolean, default: true },
    entries: [journalEntrySchema],
    tags: [{ type: String, lowercase: true, trim: true }],
    embedding: [{ type: Number }],
    embeddingUpdatedAt: { type: Date },
    viewCount: { type: Number, default: 0 },
    similarJournals: [{
      journalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Journal' },
      score: Number,
    }],
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date },
    communityPost: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
    reviewStatus: {
      type: String,
      enum: ['none', 'pending', 'reviewed', 'closed'],
      default: 'none',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
journalSchema.index({ user: 1 });
journalSchema.index({ isPublic: 1, isAnonymous: 1 });
journalSchema.index({ primarySymptoms: 1 });
journalSchema.index({ status: 1 });
journalSchema.index({ createdAt: -1 });
journalSchema.index({ tags: 1 });

// Virtual: entry count
journalSchema.virtual('entryCount').get(function () {
  return this.entries ? this.entries.length : 0;
});

// Virtual: duration in days
journalSchema.virtual('durationDays').get(function () {
  const end = this.endDate || new Date();
  return Math.floor((end - this.startDate) / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Journal', journalSchema);
