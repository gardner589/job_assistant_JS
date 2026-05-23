const express = require('express');
const { analyzeApplication } = require('../services/claude');
const Resume = require('../models/Resume');
const JobPosting = require('../models/JobPosting');
const Application = require('../models/Application');
const logger = require('../logger');

const router = express.Router();

// POST run AI analysis and save as application
router.post('/', async (req, res) => {
  try {
    const { resumeId, jobPostingId } = req.body;
    if (!resumeId || !jobPostingId) {
      return res.status(400).json({ error: 'resumeId and jobPostingId are required' });
    }

    const [resume, job] = await Promise.all([
      Resume.findById(resumeId),
      JobPosting.findById(jobPostingId),
    ]);

    if (!resume) return res.status(404).json({ error: 'Resume not found' });
    if (!job) return res.status(404).json({ error: 'Job posting not found' });

    const analysis = await analyzeApplication(resume.content, job.content);

    const application = await Application.create({
      resumeId,
      jobPostingId,
      tailoredResume: analysis.tailoredResume,
      coverLetter: analysis.coverLetter,
      alignmentScore: analysis.alignmentScore,
      alignmentSummary: analysis.alignmentSummary,
      missingKeywords: analysis.missingKeywords || [],
      strengths: analysis.strengths || [],
    });

    res.status(201).json(application);
  } catch (err) {
    const detail = err.response?.data || err.message;
    logger.error('Analysis failed', { detail });
    res.status(500).json({ error: err.message, detail });
  }
});

module.exports = router;
