import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, 'data.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Promisified database helpers to keep code clean and prevent callback hell
export const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

export const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

export const initDb = async () => {
  // Enable foreign keys
  await dbRun('PRAGMA foreign_keys = ON');

  // Create Users table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Resumes table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS resumes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      parsed_text TEXT NOT NULL,
      extracted_skills TEXT NOT NULL, -- JSON string of array
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create Jobs table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      requirements TEXT NOT NULL, -- JSON string of array of skills
      salary_range TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Matches table
  await dbRun(`
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      resume_id INTEGER NOT NULL,
      job_id INTEGER NOT NULL,
      score REAL NOT NULL,
      matched_skills TEXT NOT NULL, -- JSON string
      missing_skills TEXT NOT NULL, -- JSON string
      matched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    )
  `);

  console.log('Database tables verified/created successfully.');
  await seedJobs();
};

const seedJobs = async () => {
  const jobsCount = await dbGet('SELECT COUNT(*) as count FROM jobs');
  if (jobsCount.count > 0) {
    console.log('Jobs database already seeded.');
    return;
  }

  console.log('Seeding initial jobs database...');

  const initialJobs = [
    {
      title: 'Frontend Engineer (React)',
      company: 'TechFlow Solutions',
      location: 'San Francisco, CA (Hybrid)',
      description: 'We are looking for a passionate Frontend Engineer who loves building beautiful, high-performance user interfaces. You will work closely with designers and product managers to deliver modular, accessible React components and rich user experiences.',
      requirements: JSON.stringify(['React', 'JavaScript', 'HTML', 'CSS', 'Git', 'Webpack', 'TypeScript', 'REST APIs', 'Responsive Design']),
      salary_range: '$90,000 - $130,000'
    },
    {
      title: 'Backend Developer (Node.js)',
      company: 'SyncData Systems',
      location: 'Austin, TX (Remote)',
      description: 'Join our infrastructure team as a Node.js Backend Developer. You will be responsible for creating robust RESTful APIs, securing endpoints, optimizing database queries, and ensuring seamless data synchronization across multiple client apps.',
      requirements: JSON.stringify(['Node.js', 'Express', 'SQL', 'SQLite', 'JWT', 'REST APIs', 'Git', 'Docker', 'Redis', 'Unit Testing']),
      salary_range: '$100,000 - $140,000'
    },
    {
      title: 'Data Scientist',
      company: 'Insight Analytics',
      location: 'New York, NY (On-site)',
      description: 'We are seeking a Data Scientist to help turn raw business data into actionable insights. You will write data pipelines, train machine learning models, analyze user retention cohorts, and present your findings to key business stakeholders.',
      requirements: JSON.stringify(['Python', 'SQL', 'Pandas', 'NumPy', 'Scikit-Learn', 'Data Analysis', 'Machine Learning', 'Data Visualization', 'Tableau']),
      salary_range: '$110,000 - $150,000'
    },
    {
      title: 'DevOps Engineer',
      company: 'CloudScale Technologies',
      location: 'Seattle, WA (Remote)',
      description: 'We are looking for a DevOps Engineer to automate and scale our cloud deployment pipelines. You will configure CI/CD systems, monitor cloud health, administer container runtimes, and maintain developer environment configurations.',
      requirements: JSON.stringify(['Docker', 'Kubernetes', 'AWS', 'Linux', 'Shell Scripting', 'CI/CD', 'Git', 'Terraform', 'YAML']),
      salary_range: '$120,000 - $160,000'
    },
    {
      title: 'UI/UX Designer',
      company: 'Creative Labs',
      location: 'Los Angeles, CA (Hybrid)',
      description: 'We are seeking a UI/UX Designer to craft premium customer journeys. You will conduct user research, build high-fidelity wireframes, establish comprehensive design systems, and collaborate with developers to verify UI completeness.',
      requirements: JSON.stringify(['Figma', 'Wireframing', 'Prototyping', 'User Research', 'CSS', 'HTML', 'Design Systems', 'Communication']),
      salary_range: '$80,000 - $110,000'
    },
    {
      title: 'Marketing Specialist',
      company: 'GrowthGenius Agency',
      location: 'Chicago, IL (Remote)',
      description: 'GrowthGenius is looking for a multi-channel Marketing Specialist. You will manage search engine optimization (SEO) audits, curate newsletters, run visual campaigns, write compelling copy, and report web metrics to optimize conversion funnels.',
      requirements: JSON.stringify(['SEO', 'Content Writing', 'Copywriting', 'Google Analytics', 'Social Media', 'Communication', 'Email Marketing']),
      salary_range: '$65,000 - $85,000'
    },
    {
      title: 'Technical Product Manager',
      company: 'AppForge Corporation',
      location: 'Boston, MA (Hybrid)',
      description: 'AppForge is looking for a Technical Product Manager to lead development teams. You will write user stories, run scrum ceremonies, define the product vision, and translate executive business requests into developer requirements.',
      requirements: JSON.stringify(['Agile', 'Scrum', 'Product Roadmap', 'User Stories', 'Jira', 'Communication', 'Project Management', 'SDLC']),
      salary_range: '$115,000 - $155,000'
    }
  ];

  for (const job of initialJobs) {
    await dbRun(
      `INSERT INTO jobs (title, company, location, description, requirements, salary_range) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [job.title, job.company, job.location, job.description, job.requirements, job.salary_range]
    );
  }

  console.log('Jobs database seeded successfully!');
};

export default db;
