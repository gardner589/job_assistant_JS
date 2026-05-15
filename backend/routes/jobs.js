const express = require('express');
const { scrapeJobPosting } = require('../services/scraper');
const JobPosting = require('../models/JobPosting');

const router = express.Router();

// POST parse job from URL
router.post('/parse-url', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'url is required' });

    const { content, title, company } = await scrapeJobPosting(url);
    const job = await JobPosting.create({ url, content, title, company });
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create from plain text
router.post('/text', async (req, res) => {
  try {
    const { title, company, content } = req.body;
    if (!content) return res.status(400).json({ error: 'content is required' });

    const job = await JobPosting.create({ title, company, content });
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all job postings
router.get('/', async (req, res) => {
  try {
    const jobs = await JobPosting.find().sort({ createdAt: -1 }).select('-content');
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single job posting
router.get('/:id', async (req, res) => {
  try {
    const job = await JobPosting.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job posting not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
