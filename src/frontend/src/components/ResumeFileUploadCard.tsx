import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useGetProfile, useSaveProfile, useUpdateProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { ExternalBlob } from '../backend';
import { Upload, FileText, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { downloadResume } from '../utils/resumeDownload';
import { markResumeAsCompleted } from '../utils/resumePromptState';

export default function ResumeFileUploadCard() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: profile } = useGetProfile(principal);
  const saveProfile = useSaveProfile();
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.match(/\.(pdf|docx)$/i)) {
      toast.error('Please upload a PDF or DOCX file');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      // Determine MIME type
      const mimeType = file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');

      const updatedProfile = {
        contactInfo: profile?.contactInfo || { name: '', email: '', phone: '', linkedin: '', address: '' },
        summary: profile?.summary || '',
        skills: profile?.skills || [],
        workHistory: profile?.workHistory || [],
        education: profile?.education || [],
        resumeText: profile?.resumeText || '',
        resumeFile: {
          file: blob,
          filename: file.name,
          mimeType: mimeType,
        },
        timestamp: BigInt(Date.now() * 1000000),
      };

      if (profile) {
        await updateProfile.mutateAsync(updatedProfile);
      } else {
        await saveProfile.mutateAsync(updatedProfile);
      }

      // Immediately update the cached profile for the current principal
      if (principal) {
        queryClient.setQueryData(['profile', principal.toString()], updatedProfile);
        markResumeAsCompleted(principal.toString());
      }

      toast.success('Resume file uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload resume file');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDownload = async () => {
    if (!profile) return;

    try {
      await downloadResume({ profile });
      toast.success('Resume downloaded');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download resume');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resume File</CardTitle>
        <CardDescription>Upload your resume in PDF or DOCX format for storage and reference.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {profile?.resumeFile ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 border rounded-lg bg-muted/50">
              <FileText className="h-8 w-8 text-muted-foreground" />
              <div className="flex-1">
                <p className="font-medium">{profile.resumeFile.filename || 'Resume File'}</p>
                <p className="text-sm text-muted-foreground">
                  Uploaded on {new Date(Number(profile.timestamp) / 1000000).toLocaleDateString()}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
            <div className="space-y-2">
              <Label htmlFor="resume-replace">Replace Resume File</Label>
              <Input
                id="resume-replace"
                type="file"
                accept=".pdf,.docx"
                onChange={handleFileUpload}
                disabled={uploading}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="resume-upload">Upload Resume</Label>
            <Input
              id="resume-upload"
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileUpload}
              disabled={uploading}
            />
          </div>
        )}

        {uploading && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading... {uploadProgress}%
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
