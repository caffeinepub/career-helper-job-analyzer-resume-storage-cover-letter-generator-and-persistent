import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useGetUserJobEntries } from '../hooks/useJobs';
import { useGetUserCoverLetters, useCreateCoverLetter } from '../hooks/useCoverLetters';
import { useGetProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import CoverLetterEditor from '../components/CoverLetterEditor';
import ResumeRequiredPrompt from '../components/ResumeRequiredPrompt';
import { generateCoverLetter } from '../utils/coverLetterTemplates';
import { isResumeComplete } from '../utils/profileCompleteness';
import { Loader2, Sparkles, AlertCircle } from 'lucide-react';
import type { CoverLetter } from '../backend';

export default function CoverLetterPage() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const [selectedJobId, setSelectedJobId] = useState<string>('');
  const [currentLetter, setCurrentLetter] = useState<CoverLetter | null>(null);

  const { data: jobs = [], isLoading: jobsLoading } = useGetUserJobEntries(principal);
  const { data: coverLetters = [] } = useGetUserCoverLetters(principal);
  const { data: profile, isLoading: profileLoading, isFetched: profileFetched } = useGetProfile(principal);
  const createMutation = useCreateCoverLetter();

  const resumeComplete = profile ? isResumeComplete(profile) : false;
  const selectedJob = jobs.find((j) => j.id.toString() === selectedJobId);

  // Check if a cover letter already exists for this job
  const existingLetter = selectedJobId
    ? coverLetters.find((cl) => cl.jobId.toString() === selectedJobId)
    : null;

  const handleGenerate = () => {
    if (!selectedJob || !profile) return;

    const generated = generateCoverLetter(selectedJob, profile);
    
    createMutation.mutate(
      {
        jobId: selectedJob.id,
        intro: generated.intro,
        body: generated.body,
        closing: generated.closing,
        tailoredSkills: generated.tailoredSkills,
        companyTitle: generated.companyTitle,
        profileHighlights: generated.profileHighlights,
        fullText: generated.fullText,
      },
      {
        onSuccess: (newLetter) => {
          setCurrentLetter(newLetter);
        },
      }
    );
  };

  const handleLoadExisting = () => {
    if (existingLetter) {
      setCurrentLetter(existingLetter);
    }
  };

  // Show loading state while profile is being fetched
  if (profileLoading || !profileFetched) {
    return (
      <div className="container py-8">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // Gate access if resume is not complete
  if (!resumeComplete) {
    return (
      <div className="container py-8 space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Cover Letter Generator</h1>
          <p className="text-muted-foreground">
            Generate personalized cover letters based on your profile and job postings.
          </p>
        </div>
        <ResumeRequiredPrompt />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Cover Letter Generator</h1>
        <p className="text-muted-foreground">
          Generate personalized cover letters based on your profile and job postings.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Select Job</CardTitle>
              <CardDescription>Choose a job posting to generate a tailored cover letter.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Job Posting</Label>
                <Select value={selectedJobId} onValueChange={setSelectedJobId} disabled={jobsLoading}>
                  <SelectTrigger>
                    <SelectValue placeholder={jobsLoading ? 'Loading jobs...' : 'Select a job'} />
                  </SelectTrigger>
                  <SelectContent>
                    {jobs.map((job) => (
                      <SelectItem key={job.id.toString()} value={job.id.toString()}>
                        {job.title} at {job.company || 'Unknown Company'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedJob && !profile && (
                <Alert className="border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20">
                  <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-500" />
                  <AlertDescription className="text-amber-900 dark:text-amber-100">
                    Profile data is required to generate a cover letter. Please complete your profile first.
                  </AlertDescription>
                </Alert>
              )}

              {selectedJob && profile && (
                <div className="flex gap-2">
                  <Button
                    onClick={handleGenerate}
                    disabled={createMutation.isPending}
                    className="gap-2"
                  >
                    {createMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Generate Cover Letter
                      </>
                    )}
                  </Button>
                  {existingLetter && (
                    <Button variant="outline" onClick={handleLoadExisting}>
                      Load Saved Version
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {currentLetter && <CoverLetterEditor coverLetter={currentLetter} />}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>How It Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-muted-foreground">
                1. Select a job from your saved postings
              </p>
              <p className="text-muted-foreground">
                2. Generate a personalized cover letter
              </p>
              <p className="text-muted-foreground">
                3. Download as a professional PDF
              </p>
              <p className="text-muted-foreground">
                4. Copy sections to clipboard as needed
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
