import { useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { analyzeAlignment } from '../utils/alignmentTips';
import CopyToClipboardButton from './CopyToClipboardButton';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { JobEntry } from '../backend';

interface AlignmentTipsPanelProps {
  job: JobEntry;
  scrollToView?: boolean;
}

export default function AlignmentTipsPanel({ job, scrollToView }: AlignmentTipsPanelProps) {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: profile, isLoading: profileLoading, isFetched: profileFetched } = useGetProfile(principal);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollToView && panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [scrollToView]);

  // Show loading state while profile is being fetched
  if (profileLoading || !profileFetched) {
    return (
      <Card ref={panelRef}>
        <CardHeader>
          <CardTitle>Resume Alignment Tips</CardTitle>
          <CardDescription>Loading alignment analysis...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  // Block analysis if profile is not available
  if (!profile) {
    return (
      <Card ref={panelRef}>
        <CardHeader>
          <CardTitle>Resume Alignment Tips</CardTitle>
          <CardDescription>Complete your profile to see alignment suggestions.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const alignment = analyzeAlignment(job, profile);

  return (
    <Card ref={panelRef}>
      <CardHeader>
        <CardTitle>Resume Alignment Tips</CardTitle>
        <CardDescription>Suggestions to optimize your resume for this position</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Missing Keywords */}
        {alignment.missingKeywords.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <h4 className="font-semibold text-sm">Missing Keywords</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              Consider adding these keywords to your resume if you have relevant experience:
            </p>
            <div className="flex flex-wrap gap-2">
              {alignment.missingKeywords.map((keyword) => (
                <Badge key={keyword} variant="outline" className="border-amber-300 text-amber-700 dark:border-amber-700 dark:text-amber-400">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Weak Keywords */}
        {alignment.weakKeywords.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <h4 className="font-semibold text-sm">Keywords to Emphasize</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              You have these skills - make sure they're prominent in your resume:
            </p>
            <div className="flex flex-wrap gap-2">
              {alignment.weakKeywords.map((keyword) => (
                <Badge key={keyword} variant="secondary">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Section Suggestions */}
        {alignment.sectionSuggestions.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Section-Specific Suggestions</h4>
            <Accordion type="single" collapsible className="w-full">
              {alignment.sectionSuggestions.map((suggestion, index) => (
                <AccordionItem key={index} value={`section-${index}`}>
                  <AccordionTrigger className="text-sm font-medium">
                    {suggestion.section}
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">{suggestion.suggestion}</p>
                      <CopyToClipboardButton text={suggestion.suggestion} />
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        )}

        {/* Bullet Rewrite Suggestions */}
        {alignment.bulletRewriteSuggestions.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Bullet Point Improvements</h4>
            <Accordion type="single" collapsible className="w-full">
              {alignment.bulletRewriteSuggestions.map((suggestion, index) => (
                <AccordionItem key={index} value={`bullet-${index}`}>
                  <AccordionTrigger className="text-sm font-medium">
                    Suggestion {index + 1}
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Original:</p>
                        <p className="text-sm">{suggestion.originalBullet}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1">Improved:</p>
                        <p className="text-sm font-medium">{suggestion.rewrittenBullet}</p>
                      </div>
                      <CopyToClipboardButton text={suggestion.rewrittenBullet} />
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        )}

        {alignment.missingKeywords.length === 0 &&
          alignment.weakKeywords.length === 0 &&
          alignment.sectionSuggestions.length === 0 &&
          alignment.bulletRewriteSuggestions.length === 0 && (
            <div className="text-center py-8">
              <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                Your resume looks well-aligned with this job posting!
              </p>
            </div>
          )}
      </CardContent>
    </Card>
  );
}
