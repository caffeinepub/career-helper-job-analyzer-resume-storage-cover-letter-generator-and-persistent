import type { JobEntry, Profile } from '../backend';

interface GeneratedCoverLetter {
  intro: string;
  body: string;
  closing: string;
  tailoredSkills: string[];
  companyTitle: string;
  profileHighlights: string;
  fullText: string;
}

export function generateCoverLetter(job: JobEntry, profile: Profile): GeneratedCoverLetter {
  const companyTitle = `${job.title} at ${job.company || 'your organization'}`;
  const topSkills = job.analysis.keySkills.slice(0, 5);
  
  // Match profile skills with job skills
  const matchedSkills = profile.skills.filter(skill =>
    topSkills.some(jobSkill => skill.toLowerCase().includes(jobSkill.toLowerCase()) || jobSkill.toLowerCase().includes(skill.toLowerCase()))
  );

  // If no direct matches, use top profile skills
  const skillsToHighlight = matchedSkills.length > 0 ? matchedSkills : profile.skills.slice(0, 3);

  const intro = `Dear Hiring Manager,

I am writing to express my strong interest in the ${job.title} position${job.company ? ` at ${job.company}` : ''}. With my background in ${skillsToHighlight.slice(0, 3).join(', ')}, I am confident that I would be a valuable addition to your team.`;

  const profileHighlights = profile.workHistory.length > 0
    ? `${profile.workHistory[0].position} at ${profile.workHistory[0].company}`
    : profile.summary || 'my professional experience';

  // Build body with profile-specific content
  let bodyParts: string[] = [];
  
  if (profile.summary && profile.summary.trim().length > 0) {
    bodyParts.push(profile.summary);
  } else {
    bodyParts.push('Throughout my career, I have developed strong expertise in key areas relevant to this role.');
  }

  bodyParts.push('\nMy experience includes:');
  
  if (matchedSkills.length > 0) {
    bodyParts.push(`• Proficiency in ${matchedSkills.slice(0, 5).join(', ')}`);
  } else if (skillsToHighlight.length > 0) {
    bodyParts.push(`• Strong skills in ${skillsToHighlight.join(', ')}`);
  }
  
  if (profile.workHistory.length > 0) {
    const firstJob = profile.workHistory[0];
    const highlight = firstJob.description.split('.')[0] || 'Proven track record of delivering results';
    bodyParts.push(`• ${highlight}`);
  } else {
    bodyParts.push('• Demonstrated ability to contribute to team success');
  }
  
  bodyParts.push(`• Alignment with the ${job.analysis.seniority || 'required'} level expectations for this role`);
  
  if (topSkills.length > 0) {
    bodyParts.push(`\nI am particularly drawn to this opportunity because it aligns perfectly with my career goals and allows me to leverage my skills in ${topSkills.slice(0, 2).join(' and ')}.`);
  }

  const body = bodyParts.join('\n');

  const closing = `I would welcome the opportunity to discuss how my background and skills would benefit your team. Thank you for considering my application. I look forward to speaking with you soon.

Sincerely,
${profile.contactInfo.name || 'Your Name'}`;

  const fullText = `${intro}\n\n${body}\n\n${closing}`;

  return {
    intro,
    body,
    closing,
    tailoredSkills: matchedSkills,
    companyTitle,
    profileHighlights,
    fullText,
  };
}
