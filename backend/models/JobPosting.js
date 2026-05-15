const mongoose = require('mongoose');

const JobPostingSchema = new mongoose.Schema({
  title: { type: String },
  company: { type: String },
  url: { type: String },
  content: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('JobPosting', JobPostingSchema);
