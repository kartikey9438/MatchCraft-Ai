// A comprehensive list of technical and soft skills to identify in resumes
const SKILL_DICTIONARY = [
  // Programming Languages & Frameworks
  'react', 'javascript', 'typescript', 'html', 'css', 'node.js', 'node', 'express', 
  'python', 'pandas', 'numpy', 'scikit-learn', 'tensorflow', 'pytorch',
  'java', 'spring', 'go', 'rust', 'c#', '.net', 'ruby', 'rails', 'php', 'laravel',
  'vue', 'angular', 'svelte', 'next.js', 'redux', 'webpack', 'babel', 'sass', 'less',
  
  // Databases & Infrastructure
  'sql', 'sqlite', 'mysql', 'postgresql', 'mongodb', 'redis', 'graphql', 'rest apis', 'rest api', 'api',
  'jwt', 'oauth', 'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'linux', 'bash', 'shell', 
  'shell scripting', 'terraform', 'ci/cd', 'github actions', 'jenkins', 'git',
  
  // Design & Product
  'figma', 'wireframing', 'prototyping', 'user research', 'design systems',
  'agile', 'scrum', 'jira', 'trello', 'product roadmap', 'user stories', 'project management', 'sdlc',
  
  // Marketing & Analysis
  'seo', 'content writing', 'copywriting', 'google analytics', 'social media', 
  'email marketing', 'tableau', 'data analysis', 'data visualization', 'machine learning',
  
  // General / Soft Skills
  'communication', 'teamwork', 'leadership', 'problem solving', 'management'
];

/**
 * Normalizes text by lowercasing, removing special characters, and converting newlines to spaces.
 */
function cleanText(text) {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[^\w\s\+\-\#\.]/g, ' ') // Preserve +, -, #, . for C++, C#, .NET etc.
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts skills from the clean text based on the SKILL_DICTIONARY.
 */
export function extractSkills(text) {
  const cleaned = cleanText(text);
  const foundSkills = new Set();
  
  // Tokenize text into words
  const tokens = cleaned.split(' ');
  
  // Also check for multi-word skills like 'node.js', 'rest apis', 'machine learning'
  SKILL_DICTIONARY.forEach(skill => {
    const escapedSkill = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escapedSkill}\\b`, 'i');
    
    // Check if the skill exists as a phrase in the cleaned text
    if (regex.test(cleaned)) {
      foundSkills.add(skill);
    }
  });

  return Array.from(foundSkills);
}

/**
 * Simple TF-IDF/Jaccard semantic similarity metric between two texts
 */
function computeSemanticOverlap(text1, text2) {
  const words1 = new Set(cleanText(text1).split(' ').filter(w => w.length > 3));
  const words2 = new Set(cleanText(text2).split(' ').filter(w => w.length > 3));
  
  if (words1.size === 0 || words2.size === 0) return 0;
  
  // Find intersection
  const intersection = new Set([...words1].filter(w => words2.has(w)));
  
  // Calculate Jaccard coefficient
  const unionSize = words1.size + words2.size - intersection.size;
  return (intersection.size / unionSize) * 100;
}

/**
 * Matches a resume's extracted skills against a job's requirements and text.
 * Returns score (0-100), matchedSkills, and missingSkills.
 */
export function matchResumeToJob(resumeText, resumeSkills, job) {
  let jobReqs = [];
  try {
    jobReqs = JSON.parse(job.requirements);
  } catch (e) {
    // If details are not JSON, split by commas or keep as is
    jobReqs = typeof job.requirements === 'string' 
      ? job.requirements.split(',').map(s => s.trim())
      : [];
  }

  // Normalize case for comparison
  const normalizedResumeSkills = resumeSkills.map(s => s.toLowerCase());
  const normalizedJobReqs = jobReqs.map(s => s.toLowerCase());

  const matchedSkills = [];
  const missingSkills = [];

  normalizedJobReqs.forEach((req, index) => {
    const originalReq = jobReqs[index];
    // Check direct match
    if (normalizedResumeSkills.includes(req)) {
      matchedSkills.push(originalReq);
    } else {
      // Check if skill text is contained inside the resume text directly (catch synonyms or context)
      const cleanedResume = cleanText(resumeText);
      const reqRegex = new RegExp(`\\b${req.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
      
      if (reqRegex.test(cleanedResume)) {
        matchedSkills.push(originalReq);
      } else {
        missingSkills.push(originalReq);
      }
    }
  });

  // Calculate scores
  const reqCount = jobReqs.length;
  let skillMatchScore = 0;
  
  if (reqCount > 0) {
    skillMatchScore = (matchedSkills.length / reqCount) * 100;
  }

  // Add a minor semantic boost based on general description terms overlap
  const semanticBoost = computeSemanticOverlap(resumeText, job.description);
  
  // Weighted score: 85% skill alignment, 15% semantic general descriptions overlap
  let finalScore = (skillMatchScore * 0.85) + (semanticBoost * 0.15);
  
  // Round to nearest integer and bound it to [0, 100]
  finalScore = Math.min(100, Math.max(0, Math.round(finalScore)));

  return {
    score: finalScore,
    matched_skills: matchedSkills,
    missing_skills: missingSkills
  };
}
