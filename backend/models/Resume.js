const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  content: { type: String, required: true },
  filename: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Resume', ResumeSchema);
