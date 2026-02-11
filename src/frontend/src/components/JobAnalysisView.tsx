import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { calculateMatchScore } from '../utils/matchScore';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { JobEntry } from '../backend';

interface JobAnalysisViewProps {
  job: JobEntry;
}

export default function JobAnalysisView({ job }: JobAnalysisViewProps) {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: profile, isLoading: profileLoading, isFetched: profileFetched } = useGetProfile(principal);

  // Only calculate match score when profile is available and fetched
  const matchResult = (profileFetched && profile) ? calculateMatchScore(job, profile) : null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-500';
    if (score >= 60) return 'text-blue-600 dark:text-blue-500';
    if (score >= 40) return 'text-amber-600 dark:text-amber-500';
    return 'text-red-600 dark:text-red-500';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 60) return <TrendingUp className="h-5 w-5" />;
    if (score >= 40) return <Minus className="h-5 w-5" />;
    return <TrendingDown className="h-5 w-5" />;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Job Analysis</CardTitle>
        <CardDescription>Extracted insights from the job posting</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Match Score Section */}
        <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
          {profileLoading || !profileFetched ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-16" />
              </div>
              <Skeleton className="h-2 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          ) : matchResult ? (
            <>
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-sm">Resume Match Score</h4>
                <div className={`flex items-center gap-2 font-bold text-2xl ${getScoreColor(matchResult.score)}`}>
                  {getScoreIcon(matchResult.score)}
                  {matchResult.score}%
                </div>
              </div>
              <Progress value={matchResult.score} className="h-2" />
              <p className="text-sm text-muted-foreground">{matchResult.rationale}</p>
              
              {matchResult.matchedSkills.length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Matched Skills ({matchResult.matchedSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {matchResult.matchedSkills.slice(0, 10).map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                    {matchResult.matchedSkills.length > 10 && (
                      <Badge variant="outline" className="text-xs">
                        +{matchResult.matchedSkills.length - 10} more
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Profile data required to calculate match score.</p>
          )}
        </div>

        <Separator />

        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Key Skills</h4>
          <div className="flex flex-wrap gap-2">
            {job.analysis.keySkills.length > 0 ? (
              job.analysis.keySkills.map((skill) => (
                <Badge key={skill} variant="secondary">
                  {skill}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No skills extracted</p>
            )}
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Keywords</h4>
          <div className="flex flex-wrap gap-2">
            {job.analysis.keywords.length > 0 ? (
              job.analysis.keywords.map((keyword) => (
                <Badge key={keyword} variant="outline">
                  {keyword}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No keywords extracted</p>
            )}
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Seniority Level</h4>
          <Badge>{job.analysis.seniority || 'Not specified'}</Badge>
        </div>

        <Separator />

        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Role Type</h4>
          <p className="text-sm">{job.analysis.roleType || 'Not specified'}</p>
        </div>
      </CardContent>
    </Card>
  );
}
