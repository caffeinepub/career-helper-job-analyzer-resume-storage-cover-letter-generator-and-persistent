import type { Profile } from '../backend';

export interface ResumeDownloadOptions {
  profile: Profile;
}

/**
 * Downloads the user's resume file with the correct filename and MIME type.
 * Handles backward compatibility for profiles without metadata.
 */
export async function downloadResume(options: ResumeDownloadOptions): Promise<void> {
  const { profile } = options;

  if (!profile.resumeFile) {
    throw new Error('No resume file available');
  }

  try {
    const bytes = await profile.resumeFile.file.getBytes();
    
    // Determine MIME type and filename
    let mimeType = 'application/pdf'; // Default fallback
    let filename = 'resume.pdf'; // Default fallback
    
    if (profile.resumeFile.mimeType) {
      mimeType = profile.resumeFile.mimeType;
    }
    
    if (profile.resumeFile.filename) {
      filename = profile.resumeFile.filename;
    } else {
      // Fallback: try to infer from MIME type
      if (mimeType.includes('word') || mimeType.includes('docx')) {
        filename = 'resume.docx';
      }
    }
    
    const blob = new Blob([bytes], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Download error:', error);
    throw error;
  }
}
