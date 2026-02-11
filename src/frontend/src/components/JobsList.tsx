import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGetUserJobEntries } from '../hooks/useJobs';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Briefcase, Loader2 } from 'lucide-react';
import type { JobEntry } from '../backend';

interface JobsListProps {
  selectedJob: JobEntry | null;
  onSelectJob: (job: JobEntry) => void;
}

export default function JobsList({ selectedJob, onSelectJob }: JobsListProps) {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: jobs = [], isLoading } = useGetUserJobEntries(principal);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (jobs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Saved Jobs</CardTitle>
          <CardDescription>No jobs saved yet. Add your first job posting to get started.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Saved Jobs</CardTitle>
        <CardDescription>Select a job to view analysis and alignment tips.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {jobs.map((job) => (
          <Button
            key={job.id.toString()}
            variant={selectedJob?.id === job.id ? 'secondary' : 'outline'}
            className="w-full justify-start gap-3 h-auto py-3"
            onClick={() => onSelectJob(job)}
          >
            <Briefcase className="h-5 w-5 shrink-0" />
            <div className="flex-1 text-left">
              <p className="font-medium">{job.title}</p>
              <p className="text-sm text-muted-foreground">{job.company || 'Company not specified'}</p>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
