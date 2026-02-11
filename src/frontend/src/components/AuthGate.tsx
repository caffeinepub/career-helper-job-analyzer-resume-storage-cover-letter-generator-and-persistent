import { type ReactNode } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useCurrentUserProfile';
import LoginButton from './LoginButton';
import ProfileSetupModal from './ProfileSetupModal';
import { Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface AuthGateProps {
  children: ReactNode;
}

export default function AuthGate({ children }: AuthGateProps) {
  const { identity, isInitializing } = useInternetIdentity();
  const { 
    data: userProfile, 
    isLoading: profileLoading, 
    isFetched,
    isError: profileError,
    error: profileErrorDetails,
    retryAll,
  } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;

  // Show loading during initialization
  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Initializing...</p>
        </div>
      </div>
    );
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Career Helper</h1>
            <p className="text-lg text-muted-foreground">
              Your AI-powered career companion for job applications
            </p>
          </div>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Sign in to access your resume, analyze jobs, generate cover letters, and get career advice.
            </p>
            <LoginButton />
          </div>
        </div>
      </div>
    );
  }

  // Show error screen if profile fetch failed
  if (profileError) {
    const errorMessage = 'Failed to load your profile. Please try again.';
    const errorDetails = (profileErrorDetails as Error)?.message;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
        <div className="w-full max-w-md space-y-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error Loading Profile</AlertTitle>
            <AlertDescription className="space-y-2">
              <p>{errorMessage}</p>
              {errorDetails && (
                <p className="text-xs font-mono mt-2 opacity-75">
                  {errorDetails}
                </p>
              )}
            </AlertDescription>
          </Alert>
          <div className="flex flex-col gap-3">
            <Button onClick={retryAll} className="w-full">
              <Loader2 className="mr-2 h-4 w-4" />
              Retry
            </Button>
            <Button variant="outline" onClick={() => window.location.reload()} className="w-full">
              Reload Page
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show profile setup modal if needed (prevent flash)
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (showProfileSetup) {
    return <ProfileSetupModal />;
  }

  // Show loading while profile is being fetched
  if (profileLoading || !isFetched) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
