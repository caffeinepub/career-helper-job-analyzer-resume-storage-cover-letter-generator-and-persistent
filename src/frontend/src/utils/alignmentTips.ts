import type { JobEntry, Profile } from '../backend';

export interface AlignmentAnalysis {
  matchedKeywords: string[];
  missingKeywords: string[];
  weakKeywords: string[];
  sectionSuggestions: Array<{ section: string; suggestion: string }>;
  bulletRewriteSuggestions: Array<{ originalBullet: string; rewrittenBullet: string }>;
}

export function analyzeAlignment(job: JobEntry, profile: Profile): AlignmentAnalysis {
  const jobKeywords = [...job.analysis.keySkills, ...job.analysis.keywords].map(k => k.toLowerCase());
  const profileText = [
    profile.summary,
    ...profile.skills,
    ...profile.workHistory.map(w => `${w.position} ${w.description} ${w.skills.join(' ')}`),
  ].join(' ').toLowerCase();

  const profileSkills = profile.skills.map(s => s.toLowerCase());

  const matchedKeywords = jobKeywords.filter(keyword => 
    profileText.includes(keyword) || profileSkills.some(skill => skill.includes(keyword))
  );

  const missingKeywords = jobKeywords.filter(keyword => 
    !matchedKeywords.includes(keyword)
  ).slice(0, 10);

  // Weak keywords are those that appear in profile but not prominently
  const weakKeywords = matchedKeywords.filter(keyword =>
    profileSkills.some(skill => skill.includes(keyword)) &&
    !profile.summary.toLowerCase().includes(keyword)
  ).slice(0, 8);

  const sectionSuggestions: Array<{ section: string; suggestion: string }> = [];

  // Summary suggestions
  if (missingKeywords.length > 0) {
    sectionSuggestions.push({
      section: 'Professional Summary',
      suggestion: `Consider incorporating these key terms from the job posting: ${missingKeywords.slice(0, 5).join(', ')}. For example: "Experienced professional with expertise in ${missingKeywords.slice(0, 3).join(', ')}, seeking to leverage skills in ${job.title} role."`
    });
  }

  // Skills suggestions
  const missingSkills = job.analysis.keySkills.filter(skill => 
    !profile.skills.some(ps => ps.toLowerCase().includes(skill.toLowerCase()))
  );
  if (missingSkills.length > 0) {
    sectionSuggestions.push({
      section: 'Skills',
      suggestion: `Add these relevant skills to your resume if you have experience with them: ${missingSkills.join(', ')}. This will help your resume match the job requirements more closely.`
    });
  }

  // Experience suggestions
  if (profile.workHistory.length > 0) {
    sectionSuggestions.push({
      section: 'Work Experience',
      suggestion: `Reframe your experience bullets to highlight ${job.analysis.keySkills.slice(0, 3).join(', ')}. Use action verbs and quantify achievements where possible. Example: "Led development of [project] using ${job.analysis.keySkills[0]}, resulting in [measurable outcome]".`
    });
  }

  // Responsibilities alignment
  if (job.analysis.responsibilities.length > 0) {
    sectionSuggestions.push({
      section: 'Responsibilities Alignment',
      suggestion: `The role emphasizes: ${job.analysis.responsibilities[0]}. Ensure your experience section demonstrates similar responsibilities with concrete examples and measurable results.`
    });
  }

  // Generate bullet rewrite suggestions
  const bulletRewriteSuggestions: Array<{ originalBullet: string; rewrittenBullet: string }> = [];
  
  if (profile.workHistory.length > 0 && job.analysis.keySkills.length > 0) {
    profile.workHistory.slice(0, 2).forEach(work => {
      const descLines = work.description.split('\n').filter(line => line.trim().length > 20);
      if (descLines.length > 0) {
        const originalBullet = descLines[0].trim();
        const relevantSkills = job.analysis.keySkills.slice(0, 2).join(' and ');
        const rewrittenBullet = `${originalBullet.replace(/\.$/, '')} utilizing ${relevantSkills} to drive measurable results.`;
        bulletRewriteSuggestions.push({
          originalBullet,
          rewrittenBullet,
        });
      }
    });
  }

  return {
    matchedKeywords: [...new Set(matchedKeywords)],
    missingKeywords: [...new Set(missingKeywords)],
    weakKeywords: [...new Set(weakKeywords)],
    sectionSuggestions,
    bulletRewriteSuggestions: bulletRewriteSuggestions.slice(0, 3),
  };
}
