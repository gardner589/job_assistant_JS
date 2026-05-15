const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
  resumeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  jobPostingId: { type: mongoose.Schema.Types.ObjectId, ref: 'JobPosting', required: true },
  tailoredResume: { type: String },
  coverLetter: { type: String },
  alignmentScore: { type: Number, min: 0, max: 100 },
  alignmentSummary: { type: String },
  missingKeywords: [{ type: String }],
  strengths: [{ type: String }],
  status: {
    type: String,
    enum: ['pending', 'applied', 'interviewing', 'offered', 'rejected', 'withdrawn'],
    default: 'pending',
  },
  notes: { type: String },
  appliedAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Application', ApplicationSchema);
