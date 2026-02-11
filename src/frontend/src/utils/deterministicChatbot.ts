import type { Profile, JobEntry } from '../backend';

export function generateChatResponse(
  userMessage: string,
  profile: Profile | null | undefined,
  jobs: JobEntry[]
): string {
  const lowerMessage = userMessage.toLowerCase();

  // Greeting responses
  if (lowerMessage.match(/^(hi|hello|hey|greetings)/)) {
    return `Hello! I'm your career assistant. I can help you with:
• Resume and profile advice
• Job application strategies
• Interview preparation tips
• Career development guidance

What would you like to know?`;
  }

  // Profile/resume questions
  if (lowerMessage.includes('resume') || lowerMessage.includes('profile')) {
    if (!profile) {
      return "I notice you haven't completed your profile yet. Head over to the Resume page to add your information, and I'll be able to give you personalized advice!";
    }
    return `Based on your profile, you have strong skills in ${profile.skills.slice(0, 3).join(', ')}. ${
      profile.workHistory.length > 0
        ? `Your experience as ${profile.workHistory[0].position} is valuable.`
        : 'Consider adding work experience to strengthen your profile.'
    } Make sure to keep your resume updated with quantifiable achievements!`;
  }

  // Skills questions
  if (lowerMessage.includes('skill')) {
    if (!profile || profile.skills.length === 0) {
      return "Add your skills to your profile so I can provide personalized recommendations! Go to the Resume page to get started.";
    }
    return `Your current skills include: ${profile.skills.join(', ')}. To stay competitive, consider:
• Keeping these skills up-to-date with latest trends
• Adding certifications to validate your expertise
• Learning complementary skills in your field
• Practicing through projects and real-world applications`;
  }

  // Job-related questions
  if (lowerMessage.includes('job') || lowerMessage.includes('application')) {
    if (jobs.length === 0) {
      return "You haven't saved any job postings yet. Use the Job Analyzer to add positions you're interested in, and I can help you tailor your application materials!";
    }
    return `You have ${jobs.length} saved job${jobs.length > 1 ? 's' : ''}. Here are some tips:
• Customize your resume for each application
• Use keywords from the job description
• Highlight relevant achievements
• Follow up after applying
• Prepare for interviews by researching the company`;
  }

  // Interview questions
  if (lowerMessage.includes('interview')) {
    return `Interview preparation tips:
• Research the company thoroughly
• Prepare STAR method examples (Situation, Task, Action, Result)
• Practice common interview questions
• Prepare thoughtful questions to ask the interviewer
• Dress professionally and arrive early
• Follow up with a thank-you email within 24 hours`;
  }

  // Cover letter questions
  if (lowerMessage.includes('cover letter')) {
    return `Cover letter best practices:
• Customize for each position
• Address the hiring manager by name if possible
• Open with a strong hook
• Highlight 2-3 key achievements
• Show enthusiasm for the role and company
• Keep it concise (3-4 paragraphs)
• Proofread carefully
Use the Cover Letter Generator to create tailored letters!`;
  }

  // Career advice
  if (lowerMessage.includes('career') || lowerMessage.includes('advice')) {
    return `General career advice:
• Set clear short-term and long-term goals
• Network actively (LinkedIn, industry events)
• Seek mentorship and continuous learning
• Document your achievements regularly
• Stay current with industry trends
• Build a strong online professional presence
• Don't be afraid to negotiate offers`;
  }

  // Salary/negotiation
  if (lowerMessage.includes('salary') || lowerMessage.includes('negotiat')) {
    return `Salary negotiation tips:
• Research market rates for your role and location
• Know your worth based on experience and skills
• Wait for the employer to mention numbers first
• Consider the full compensation package (benefits, PTO, etc.)
• Practice your negotiation conversation
• Be professional and confident
• Get the offer in writing before accepting`;
  }

  // Default response
  return `I'm here to help with your career! I can assist with:
• Resume and profile optimization
• Job search strategies
• Interview preparation
• Cover letter writing
• Career development advice
• Salary negotiation tips

${profile ? `Based on your profile, you're positioned well with skills in ${profile.skills.slice(0, 2).join(' and ')}.` : 'Complete your profile to get personalized advice!'}

What specific aspect would you like to discuss?`;
}
