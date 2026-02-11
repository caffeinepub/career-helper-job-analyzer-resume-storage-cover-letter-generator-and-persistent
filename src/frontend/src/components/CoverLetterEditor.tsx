import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CopyToClipboardButton from './CopyToClipboardButton';
import { useGetProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { generateCoverLetterPdf } from '../utils/coverLetterPdf';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import type { CoverLetter } from '../backend';

interface CoverLetterEditorProps {
  coverLetter: CoverLetter;
}

export default function CoverLetterEditor({ coverLetter }: CoverLetterEditorProps) {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: profile } = useGetProfile(principal);

  const handleDownloadPdf = () => {
    try {
      generateCoverLetterPdf({ coverLetter, profile });
      toast.success('Cover letter downloaded as text file. Open in Word to format and save as PDF.');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download cover letter');
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Cover Letter</CardTitle>
            <CardDescription>Review and customize your generated cover letter</CardDescription>
          </div>
          <Button onClick={handleDownloadPdf} variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Download
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="full">Full Letter</TabsTrigger>
            <TabsTrigger value="intro">Intro</TabsTrigger>
            <TabsTrigger value="body">Body</TabsTrigger>
            <TabsTrigger value="closing">Closing</TabsTrigger>
          </TabsList>

          <TabsContent value="full" className="space-y-4">
            <div className="space-y-2">
              <Label>Complete Cover Letter</Label>
              <Textarea value={coverLetter.fullText} rows={16} readOnly className="font-mono text-sm" />
            </div>
            <CopyToClipboardButton text={coverLetter.fullText} />
          </TabsContent>

          <TabsContent value="intro" className="space-y-4">
            <div className="space-y-2">
              <Label>Introduction</Label>
              <Textarea value={coverLetter.intro} rows={6} readOnly className="font-mono text-sm" />
            </div>
            <CopyToClipboardButton text={coverLetter.intro} />
          </TabsContent>

          <TabsContent value="body" className="space-y-4">
            <div className="space-y-2">
              <Label>Body</Label>
              <Textarea value={coverLetter.body} rows={10} readOnly className="font-mono text-sm" />
            </div>
            <CopyToClipboardButton text={coverLetter.body} />
          </TabsContent>

          <TabsContent value="closing" className="space-y-4">
            <div className="space-y-2">
              <Label>Closing</Label>
              <Textarea value={coverLetter.closing} rows={6} readOnly className="font-mono text-sm" />
            </div>
            <CopyToClipboardButton text={coverLetter.closing} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
