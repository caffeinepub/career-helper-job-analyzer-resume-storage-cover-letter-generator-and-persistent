import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@tanstack/react-router';
import { FileUp, AlertCircle } from 'lucide-react';

export default function ResumeRequiredPrompt() {
  const navigate = useNavigate();

  return (
    <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20">
      <CardHeader>
        <div className="flex items-start gap-3">
          <AlertCircle className="h-6 w-6 text-amber-600 dark:text-amber-500 mt-0.5" />
          <div className="space-y-1">
            <CardTitle className="text-amber-900 dark:text-amber-100">Resume Required</CardTitle>
            <CardDescription className="text-amber-700 dark:text-amber-300">
              Please upload your resume before using this feature.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-amber-800 dark:text-amber-200 mb-4">
          To analyze job postings and generate personalized content, we need your resume information. 
          Upload a resume file (PDF or DOCX) or add your resume details to get started.
        </p>
        <Button
          onClick={() => navigate({ to: '/resume' })}
          className="gap-2"
        >
          <FileUp className="h-4 w-4" />
          Upload Resume
        </Button>
      </CardContent>
    </Card>
  );
}
