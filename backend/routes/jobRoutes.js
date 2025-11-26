import express from 'express';
import { Job } from '../models/Job.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public list jobs
router.get('/', async (req, res) => {
  const { search, location, type } = req.query;
  const query = { isActive: true };

  if (search) query.title = { $regex: search, $options: 'i' };
  if (location) query.location = { $regex: location, $options: 'i' };
  if (type) query.type = type;

  const jobs = await Job.find(query).sort({ createdAt: -1 });
  res.json(jobs);
});

// Get single job
router.get('/:id', async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json(job);
});

// Create job (recruiter)
router.post('/', protect, requireRole('recruiter', 'admin'), async (req, res) => {
  const job = await Job.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json(job);
});

// Update job
router.put('/:id', protect, requireRole('recruiter', 'admin'), async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (job.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not allowed' });
  }
  Object.assign(job, req.body);
  await job.save();
  res.json(job);
});

// Delete / deactivate job
router.delete('/:id', protect, requireRole('recruiter', 'admin'), async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  await job.deleteOne();
  res.status(204).end();
});

export default router;
