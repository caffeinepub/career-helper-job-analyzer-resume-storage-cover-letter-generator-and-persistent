import { useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { FileText, Briefcase, Mail, MessageSquare, ArrowRight, Upload } from 'lucide-react';
import { useGetCallerUserProfile } from '../hooks/useCurrentUserProfile';
import { useGetProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { isResumeComplete } from '../utils/profileCompleteness';
import { shouldShowPrompt, markPromptAsSeen } from '../utils/resumePromptState';

export default function Dashboard() {
  const { data: userProfile } = useGetCallerUserProfile();
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: profile, isLoading: profileLoading, isFetched: profileFetched } = useGetProfile(principal);

  const resumeComplete = isResumeComplete(profile);
  const principalString = principal?.toString() || '';
  
  // Only show prompt when profile is fetched (not loading) and conditions are met
  const showPrompt = principalString && profileFetched && !profileLoading && shouldShowPrompt(principalString, resumeComplete);

  // Mark prompt as seen when it's displayed
  useEffect(() => {
    if (showPrompt && principalString) {
      markPromptAsSeen(principalString);
    }
  }, [showPrompt, principalString]);

  const features = [
    {
      title: 'Resume Manager',
      description: 'Upload and manage your resume, edit your profile, and keep your information up to date.',
      icon: FileText,
      path: '/resume',
      color: 'text-amber-600 dark:text-amber-400',
    },
    {
      title: 'Job Analyzer',
      description: 'Analyze job postings to extract key skills, requirements, and get tailored resume suggestions.',
      icon: Briefcase,
      path: '/jobs',
      color: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Cover Letter Generator',
      description: 'Generate personalized cover letters based on job postings and your resume.',
      icon: Mail,
      path: '/cover-letters',
      color: 'text-rose-600 dark:text-rose-400',
    },
    {
      title: 'Career Chat',
      description: 'Ask questions and get career advice tailored to your profile and job applications.',
      icon: MessageSquare,
      path: '/chatbot',
      color: 'text-indigo-600 dark:text-indigo-400',
    },
  ];

  return (
    <div className="container py-8 space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 to-stone-100 dark:from-stone-900 dark:to-stone-800 p-8 md:p-12">
        <div className="relative z-10 max-w-3xl space-y-4">
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Welcome back, {userProfile?.name || 'there'}!
          </h1>
          <p className="text-lg text-muted-foreground">
            Your comprehensive career toolkit for landing your dream job. Analyze positions, optimize your resume, and
            craft compelling cover letters.
          </p>
        </div>
        <div className="absolute right-0 top-0 h-full w-1/2 opacity-20">
          <img
            src="/assets/generated/career-hero.dim_1600x900.png"
            alt="Career Helper"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* One-time Resume Prompt */}
      {showPrompt && (
        <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
          <Upload className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <AlertDescription className="flex items-center justify-between gap-4">
            <span className="text-base">
              Before we get started, let's upload your resume.
            </span>
            <Link to="/resume">
              <Button variant="default" size="sm">
                Upload Resume
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </AlertDescription>
        </Alert>
      )}

      {/* Features Grid */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Get Started</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.path} className="group hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className={`rounded-lg bg-muted p-3 ${feature.color}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                  <CardTitle className="mt-4">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to={feature.path}>
                    <Button variant="ghost" className="group-hover:translate-x-1 transition-transform">
                      Get Started
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
