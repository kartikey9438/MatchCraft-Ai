import express from 'express';
import { dbAll, dbGet } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all jobs (requires authentication)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const jobs = await dbAll('SELECT * FROM jobs ORDER BY created_at DESC');
    
    // Parse requirements JSON strings back to arrays
    const formattedJobs = jobs.map(job => ({
      ...job,
      requirements: JSON.parse(job.requirements)
    }));
    
    res.json({ jobs: formattedJobs });
  } catch (err) {
    console.error('Fetch Jobs Error:', err.message);
    res.status(500).json({ error: 'Server error retrieving jobs list' });
  }
});

// Get job by ID (requires authentication)
router.get('/:id', authMiddleware, async (req, res) => {
  const jobId = req.params.id;
  try {
    const job = await dbGet('SELECT * FROM jobs WHERE id = ?', [jobId]);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    res.json({
      job: {
        ...job,
        requirements: JSON.parse(job.requirements)
      }
    });
  } catch (err) {
    console.error('Fetch Job Details Error:', err.message);
    res.status(500).json({ error: 'Server error retrieving job details' });
  }
});

export default router;
