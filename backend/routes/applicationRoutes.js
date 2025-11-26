import express from 'express';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Candidate apply
router.post('/:jobId', protect, requireRole('candidate'), async (req, res) => {
  const { jobId } = req.params;
  const { coverLetter } = req.body;

  const job = await Job.findById(jobId);
  if (!job || !job.isActive) return res.status(400).json({ message: 'Invalid job' });

  const existing = await Application.findOne({
    job: jobId,
    candidate: req.user._id
  });
  if (existing) return res.status(400).json({ message: 'Already applied' });

  const app = await Application.create({
    job: jobId,
    candidate: req.user._id,
    coverLetter
  });

  res.status(201).json(app);
});

// Candidate view own applications
router.get('/me', protect, requireRole('candidate'), async (req, res) => {
  const apps = await Application.find({ candidate: req.user._id })
    .populate('job')
    .sort({ createdAt: -1 });
  res.json(apps);
});

// Recruiter view applications for their jobs
router.get('/job/:jobId', protect, requireRole('recruiter', 'admin'), async (req, res) => {
  const { jobId } = req.params;
  const apps = await Application.find({ job: jobId })
    .populate('candidate', 'name email skills')
    .sort({ createdAt: -1 });
  res.json(apps);
});

// Update status (recruiter)
router.put('/:id/status', protect, requireRole('recruiter', 'admin'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const app = await Application.findById(id).populate('job');
  if (!app) return res.status(404).json({ message: 'Not found' });

  // Optionally check job owner here
  app.status = status;
  await app.save();
  res.json(app);
});

export default router;
