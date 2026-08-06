const mongoose = require('mongoose');

const doctorReviewSchema = new mongoose.Schema(
  {
    journal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journal',
      required: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'closed'],
      default: 'pending',
    },
    patientNote: {
      type: String,
      maxlength: [1000, 'Patient note cannot exceed 1000 characters'],
      default: '',
    },
    // Doctor fills these when reviewing
    educationalNotes: {
      type: String,
      maxlength: [3000, 'Educational notes cannot exceed 3000 characters'],
      default: '',
    },
    suggestedNextSteps: [{ type: String, trim: true }],
    recommendedSpecialistType: {
      type: String,
      trim: true,
      default: '',
    },
    safetyWarnings: [{ type: String, trim: true }],
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

doctorReviewSchema.index({ journal: 1 });
doctorReviewSchema.index({ patient: 1, status: 1 });
doctorReviewSchema.index({ doctor: 1, status: 1 });
doctorReviewSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('DoctorReview', doctorReviewSchema);
