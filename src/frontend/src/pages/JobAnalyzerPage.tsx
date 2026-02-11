import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import JobEntryForm from '../components/JobEntryForm';
import JobsList from '../components/JobsList';
import JobAnalysisView from '../components/JobAnalysisView';
import AlignmentTipsPanel from '../components/AlignmentTipsPanel';
import DocumentsPanel from '../components/DocumentsPanel';
import ResumeRequiredPrompt from '../components/ResumeRequiredPrompt';
import { useGetProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { isResumeComplete } from '../utils/profileCompleteness';
import { Plus, List, FileText, Sparkles } from 'lucide-react';
import type { JobEntry } from '../backend';

export default function JobAnalyzerPage() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: profile, isLoading: profileLoading, isFetched: profileFetched } = useGetProfile(principal);
  const [selectedJob, setSelectedJob] = useState<JobEntry | null>(null);
  const [activeTab, setActiveTab] = useState('list');
  const [showOptimizationPrompt, setShowOptimizationPrompt] = useState(false);
  const [scrollToAlignment, setScrollToAlignment] = useState(false);

  const resumeComplete = profile ? isResumeComplete(profile) : false;

  const handleJobCreated = (job: JobEntry) => {
    setSelectedJob(job);
    setActiveTab('list');
    setShowOptimizationPrompt(true);
    setScrollToAlignment(false);
  };

  const handleJobSelected = (job: JobEntry) => {
    setSelectedJob(job);
    setShowOptimizationPrompt(true);
    setScrollToAlignment(false);
  };

  const handleOptimizeResume = () => {
    setShowOptimizationPrompt(false);
    setScrollToAlignment(true);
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
          <h1 className="text-3xl font-bold tracking-tight">Job Analyzer</h1>
          <p className="text-muted-foreground">
            Analyze job postings, extract key requirements, and get resume alignment tips.
          </p>
        </div>
        <ResumeRequiredPrompt />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Job Analyzer</h1>
        <p className="text-muted-foreground">
          Analyze job postings, extract key requirements, and get resume alignment tips.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="list" className="gap-2">
                <List className="h-4 w-4" />
                Jobs
              </TabsTrigger>
              <TabsTrigger value="add" className="gap-2">
                <Plus className="h-4 w-4" />
                Add Job
              </TabsTrigger>
              <TabsTrigger value="documents" className="gap-2">
                <FileText className="h-4 w-4" />
                Documents
              </TabsTrigger>
            </TabsList>

            <TabsContent value="list" className="space-y-6">
              <JobsList selectedJob={selectedJob} onSelectJob={handleJobSelected} />
              
              {selectedJob && showOptimizationPrompt && (
                <Alert className="border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20">
                  <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-500" />
                  <AlertDescription className="flex items-center justify-between">
                    <span className="text-blue-900 dark:text-blue-100">
                      Want to optimize your resume for this job?
                    </span>
                    <Button
                      onClick={handleOptimizeResume}
                      size="sm"
                      variant="outline"
                      className="ml-4 border-blue-300 hover:bg-blue-100 dark:border-blue-700 dark:hover:bg-blue-900"
                    >
                      View Optimization Tips
                    </Button>
                  </AlertDescription>
                </Alert>
              )}
              
              {selectedJob && (
                <>
                  <JobAnalysisView job={selectedJob} />
                  <AlignmentTipsPanel job={selectedJob} scrollToView={scrollToAlignment} />
                </>
              )}
            </TabsContent>

            <TabsContent value="add">
              <Card>
                <CardHeader>
                  <CardTitle>Add New Job</CardTitle>
                  <CardDescription>Enter job posting details to analyze and save.</CardDescription>
                </CardHeader>
                <CardContent>
                  <JobEntryForm onJobCreated={handleJobCreated} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents">
              <DocumentsPanel />
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-muted-foreground">
                • Paste the full job description for best analysis
              </p>
              <p className="text-muted-foreground">
                • Upload job posting PDFs for reference
              </p>
              <p className="text-muted-foreground">
                • Review alignment tips to optimize your resume
              </p>
              <p className="text-muted-foreground">
                • Check your match score to gauge fit
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
