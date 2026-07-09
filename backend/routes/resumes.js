import express from 'express';
import multer from 'multer';
import pdfParse from 'pdf-parse';
import { dbAll, dbGet, dbRun } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';
import { extractSkills, matchResumeToJob } from '../matcher.js';

const router = express.Router();

// Multer in-memory storage config
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ['application/pdf', 'text/plain'];
    const allowedExtensions = ['.pdf', '.txt'];
    const ext = file.originalname.substring(file.originalname.lastIndexOf('.')).toLowerCase();
    
    if (allowedMimeTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and TXT resumes are supported.'));
    }
  }
});

// Middleware wrapper for handling Multer errors gracefully
const uploadHandler = (req, res, next) => {
  const uploadSingle = upload.single('resume');
  uploadSingle(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Resume file too large. Maximum size is 2MB.' });
      }
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
};

// Route: Upload and Match Resume
router.post('/upload', authMiddleware, uploadHandler, async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Please upload a resume file (PDF or TXT)' });
  }

  const { originalname, buffer, mimetype } = req.file;
  let parsedText = '';

  try {
    // 1. Parse File Content in-memory
    if (mimetype === 'application/pdf') {
      try {
        const pdfData = await pdfParse(buffer);
        parsedText = pdfData.text;
      } catch (parseErr) {
        console.error('PDF parsing error:', parseErr.message);
        return res.status(422).json({ error: 'Unable to parse PDF text. Ensure the file is not corrupted or password-protected.' });
      }
    } else {
      // Plain text file
      parsedText = buffer.toString('utf-8');
    }

    if (!parsedText || parsedText.trim().length === 0) {
      return res.status(422).json({ error: 'Resume file appears to be empty or unreadable.' });
    }

    // 2. Extract Skills
    const skills = extractSkills(parsedText);

    // 3. Save Resume to Database
    const resumeInsert = await dbRun(
      `INSERT INTO resumes (user_id, filename, parsed_text, extracted_skills) 
       VALUES (?, ?, ?, ?)`,
      [req.user.id, originalname, parsedText, JSON.stringify(skills)]
    );
    const resumeId = resumeInsert.lastID;

    // 4. Fetch All Seeding Jobs
    const jobs = await dbAll('SELECT * FROM jobs');
    
    const matchesList = [];

    // 5. Match Resume with each Job & Store results
    for (const job of jobs) {
      const matchResult = matchResumeToJob(parsedText, skills, job);
      
      await dbRun(
        `INSERT INTO matches (resume_id, job_id, score, matched_skills, missing_skills) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          resumeId,
          job.id,
          matchResult.score,
          JSON.stringify(matchResult.matched_skills),
          JSON.stringify(matchResult.missing_skills)
        ]
      );

      matchesList.push({
        job_id: job.id,
        job_title: job.title,
        company: job.company,
        location: job.location,
        salary_range: job.salary_range,
        score: matchResult.score,
        matched_skills: matchResult.matched_skills,
        missing_skills: matchResult.missing_skills
      });
    }

    // Sort matches by score descending
    matchesList.sort((a, b) => b.score - a.score);

    res.json({
      message: 'Resume analyzed and matched successfully',
      resume: {
        id: resumeId,
        filename: originalname,
        extracted_skills: skills
      },
      matches: matchesList
    });

  } catch (err) {
    console.error('Resume Processing Error:', err.message);
    res.status(500).json({ error: 'Internal server error during resume matching' });
  }
});

// Route: Get past uploaded resumes (Upload history)
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const resumes = await dbAll(
      `SELECT id, filename, extracted_skills, uploaded_at 
       FROM resumes 
       WHERE user_id = ? 
       ORDER BY uploaded_at DESC`,
      [req.user.id]
    );

    // Format fields
    const formattedResumes = resumes.map(r => ({
      ...r,
      extracted_skills: JSON.parse(r.extracted_skills)
    }));

    res.json({ resumes: formattedResumes });
  } catch (err) {
    console.error('Fetch History Error:', err.message);
    res.status(500).json({ error: 'Server error retrieving history' });
  }
});

// Route: Get match analysis for a specific resume
router.get('/match/:resumeId', authMiddleware, async (req, res) => {
  const resumeId = req.params.resumeId;
  try {
    // Authenticity check: Ensure the resume belongs to this user
    const resume = await dbGet('SELECT user_id FROM resumes WHERE id = ?', [resumeId]);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    if (resume.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied: Unauthorized view' });
    }

    // Retrieve the match scores and job details
    const matches = await dbAll(
      `SELECT m.score, m.matched_skills, m.missing_skills, j.id as job_id, j.title as job_title, j.company, j.location, j.salary_range, j.description 
       FROM matches m
       JOIN jobs j ON m.job_id = j.id
       WHERE m.resume_id = ?
       ORDER BY m.score DESC`,
      [resumeId]
    );

    // Format response JSON blocks
    const formattedMatches = matches.map(m => ({
      score: m.score,
      matched_skills: JSON.parse(m.matched_skills),
      missing_skills: JSON.parse(m.missing_skills),
      job: {
        id: m.job_id,
        title: m.job_title,
        company: m.company,
        location: m.location,
        salary_range: m.salary_range,
        description: m.description
      }
    }));

    res.json({ matches: formattedMatches });
  } catch (err) {
    console.error('Fetch Matches Error:', err.message);
    res.status(500).json({ error: 'Server error retrieving match details' });
  }
});

export default router;
