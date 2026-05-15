const express = require('express');
const Application = require('../models/Application');

const router = express.Router();

// GET all applications with populated references
router.get('/', async (req, res) => {
  try {
    const apps = await Application.find()
      .populate('resumeId', 'name')
      .populate('jobPostingId', 'title company url')
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single application
router.get('/:id', async (req, res) => {
  try {
    const app = await Application.findById(req.params.id)
      .populate('resumeId', 'name content')
      .populate('jobPostingId', 'title company url content');
    if (!app) return res.status(404).json({ error: 'Application not found' });
    res.json(app);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH update status, notes, or applied date
router.patch('/:id', async (req, res) => {
  try {
    const { status, notes, appliedAt, tailoredResume, coverLetter } = req.body;
    const update = {};
    if (status !== undefined) update.status = status;
    if (notes !== undefined) update.notes = notes;
    if (appliedAt !== undefined) update.appliedAt = appliedAt;
    if (tailoredResume !== undefined) update.tailoredResume = tailoredResume;
    if (coverLetter !== undefined) update.coverLetter = coverLetter;

    const app = await Application.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('resumeId', 'name')
      .populate('jobPostingId', 'title company url');
    if (!app) return res.status(404).json({ error: 'Application not found' });
    res.json(app);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE application
router.delete('/:id', async (req, res) => {
  try {
    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
