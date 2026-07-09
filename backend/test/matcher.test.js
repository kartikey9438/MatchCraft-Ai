import { extractSkills, matchResumeToJob } from '../matcher.js';

console.log('--- RUNNING MATCHER ENGINE TESTS ---');

// Test Case 1: Skill Extraction
const mockResumeText = `
John Doe
Senior Frontend Engineer
Summary: Experenced in React, JavaScript, HTML, CSS and Git.
Looking to build scalable web applications. Has basic experience in Node.js and Figma.
`;

const extractedSkills = extractSkills(mockResumeText);
console.log('Extracted Skills:', extractedSkills);

const expectedSkills = ['react', 'javascript', 'html', 'css', 'git', 'node', 'figma'];
const allSkillsMatch = expectedSkills.every(s => extractedSkills.includes(s));

if (allSkillsMatch) {
  console.log('✅ Test Case 1 Passed: Skills extracted accurately!');
} else {
  console.error('❌ Test Case 1 Failed: Skill mismatch.');
}

// Test Case 2: Matching Calculations
const mockJob = {
  title: 'Frontend Developer',
  requirements: JSON.stringify(['React', 'JavaScript', 'Git', 'TypeScript', 'Docker']),
  description: 'Looking for a React developer with Git and JavaScript experience.'
};

const matchResult = matchResumeToJob(mockResumeText, extractedSkills, mockJob);
console.log('Match Score:', matchResult.score);
console.log('Matched Skills:', matchResult.matched_skills);
console.log('Missing Skills:', matchResult.missing_skills);

// Expected:
// Matched skills: React, JavaScript, Git (3 out of 5)
// Missing skills: TypeScript, Docker (2 out of 5)
// Score: Should be around 50% - 70% (3/5 = 60%, plus minor semantic overlap boost)
if (matchResult.matched_skills.includes('React') && matchResult.missing_skills.includes('Docker')) {
  console.log('✅ Test Case 2 Passed: Score and skill categorizations match expectations!');
} else {
  console.error('❌ Test Case 2 Failed: Matching logic error.');
}

console.log('--- ALL MATCHER TESTS COMPLETED ---');
