import type { CoverLetter, Profile } from '../backend';

export interface CoverLetterPdfOptions {
  coverLetter: CoverLetter;
  profile?: Profile | null;
}

/**
 * Generates a professional cover letter as a downloadable text file.
 * Since jsPDF is not available, we create a well-formatted text document
 * that users can open in Word or other word processors and format as needed.
 */
export function generateCoverLetterPdf(options: CoverLetterPdfOptions): void {
  const { coverLetter, profile } = options;

  let content = '';

  // Add contact information if available
  if (profile?.contactInfo) {
    const { name, email, phone, address } = profile.contactInfo;
    
    if (name) content += `${name}\n`;
    if (address) content += `${address}\n`;
    if (phone) content += `${phone}\n`;
    if (email) content += `${email}\n`;
    
    content += '\n';
  }

  // Add date
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  content += `${today}\n\n`;

  // Add company/position info
  if (coverLetter.companyTitle) {
    content += `${coverLetter.companyTitle}\n\n`;
  }

  // Add the full letter content
  content += coverLetter.fullText;

  // Create a blob and download
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  
  const filename = `cover-letter-${coverLetter.companyTitle.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.txt`;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
