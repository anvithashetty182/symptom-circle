const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialty: {
      type: String,
      required: [true, 'Specialty is required'],
      trim: true,
    },
    licenseNumber: {
      type: String,
      required: [true, 'License number is required'],
      trim: true,
    },
    licenseDocument: {
      url: String,
      publicId: String,
    },
    yearsOfExperience: { type: Number, min: 0 },
    institution: { type: String, trim: true },
    bio: { type: String, maxlength: 1000 },
    qualification: { type: String, trim: true, default: '' },
    languages: [{ type: String, trim: true }],
    consultationMode: {
      type: String,
      enum: ['online', 'in-person', 'both', ''],
      default: '',
    },
    availability: {
      isAvailable: { type: Boolean, default: true },
      schedule: { type: String, default: '' },
    },
    certificateDocument: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
    rejectionReason: { type: String, default: '' },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

doctorSchema.index({ verificationStatus: 1 });
doctorSchema.index({ specialty: 1 });

module.exports = mongoose.model('Doctor', doctorSchema);
