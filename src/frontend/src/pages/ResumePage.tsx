import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ResumeFileUploadCard from '../components/ResumeFileUploadCard';
import ProfileEditorForm from '../components/ProfileEditorForm';
import { FileText, User } from 'lucide-react';

export default function ResumePage() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="container py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Resume Manager</h1>
        <p className="text-muted-foreground">
          Upload your resume file and manage your professional profile information.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="profile" className="gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="file" className="gap-2">
            <FileText className="h-4 w-4" />
            Resume File
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Professional Profile</CardTitle>
              <CardDescription>
                Edit your contact information, summary, skills, work experience, and education.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileEditorForm />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="file" className="space-y-6">
          <ResumeFileUploadCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
