import type { Profile } from '../backend';

/**
 * Determines if a user profile has a complete resume.
 * A resume is considered complete if either:
 * - A resume file is uploaded, OR
 * - Resume text is provided and not empty/whitespace
 */
export function isResumeComplete(profile: Profile | null | undefined): boolean {
  if (!profile) return false;
  
  // Check if resume file exists
  if (profile.resumeFile) return true;
  
  // Check if resume text exists and is not empty/whitespace
  if (profile.resumeText && profile.resumeText.trim().length > 0) return true;
  
  return false;
}
