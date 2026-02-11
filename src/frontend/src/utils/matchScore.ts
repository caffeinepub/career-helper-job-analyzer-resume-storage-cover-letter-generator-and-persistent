import type { JobEntry, Profile } from '../backend';

export interface MatchScoreResult {
  score: number;
  rationale: string;
  matchedSkills: string[];
  missingSkills: string[];
}

/**
 * Computes a deterministic 0-100% match score between a job and a user profile.
 * The score is based on keyword/skill overlap between the job requirements and the user's profile.
 */
export function calculateMatchScore(job: JobEntry, profile: Profile | null | undefined): MatchScoreResult {
  if (!profile) {
    return {
      score: 0,
      rationale: 'No profile data available. Please complete your profile to see your match score.',
      matchedSkills: [],
      missingSkills: [],
    };
  }

  // Collect all job keywords and skills (case-insensitive)
  const jobKeywords = new Set<string>();
  job.analysis.keySkills.forEach(skill => jobKeywords.add(skill.toLowerCase().trim()));
  job.analysis.keywords.forEach(keyword => jobKeywords.add(keyword.toLowerCase().trim()));
  job.skills.forEach(skill => jobKeywords.add(skill.toLowerCase().trim()));

  if (jobKeywords.size === 0) {
    return {
      score: 0,
      rationale: 'This job posting has no extractable skills or keywords to match against.',
      matchedSkills: [],
      missingSkills: [],
    };
  }

  // Collect all profile skills and keywords from various sources
  const profileKeywords = new Set<string>();
  profile.skills.forEach(skill => profileKeywords.add(skill.toLowerCase().trim()));
  
  // Extract keywords from work history
  profile.workHistory.forEach(work => {
    work.skills.forEach(skill => profileKeywords.add(skill.toLowerCase().trim()));
    // Extract words from position and description
    const words = [...work.position.split(/\s+/), ...work.description.split(/\s+/)];
    words.forEach(word => {
      const cleaned = word.toLowerCase().replace(/[^a-z0-9+#]/g, '');
      if (cleaned.length > 2) profileKeywords.add(cleaned);
    });
  });

  // Extract keywords from resume text
  if (profile.resumeText && profile.resumeText.trim().length > 0) {
    const words = profile.resumeText.split(/\s+/);
    words.forEach(word => {
      const cleaned = word.toLowerCase().replace(/[^a-z0-9+#]/g, '');
      if (cleaned.length > 2) profileKeywords.add(cleaned);
    });
  }

  // Calculate matches
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  jobKeywords.forEach(jobKeyword => {
    if (profileKeywords.has(jobKeyword)) {
      matchedSkills.push(jobKeyword);
    } else {
      missingSkills.push(jobKeyword);
    }
  });

  // Calculate score as percentage of matched keywords
  const score = Math.round((matchedSkills.length / jobKeywords.size) * 100);

  let rationale = '';
  if (score >= 80) {
    rationale = `Excellent match! You have ${matchedSkills.length} of ${jobKeywords.size} required skills and keywords.`;
  } else if (score >= 60) {
    rationale = `Good match. You have ${matchedSkills.length} of ${jobKeywords.size} required skills. Consider highlighting these in your application.`;
  } else if (score >= 40) {
    rationale = `Moderate match. You have ${matchedSkills.length} of ${jobKeywords.size} required skills. You may want to emphasize transferable skills.`;
  } else if (score > 0) {
    rationale = `Limited match. You have ${matchedSkills.length} of ${jobKeywords.size} required skills. This role may require additional qualifications.`;
  } else {
    rationale = 'No direct skill matches found. Consider whether your transferable skills apply to this role.';
  }

  return {
    score,
    rationale,
    matchedSkills,
    missingSkills,
  };
}
