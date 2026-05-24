// Route guard that:
// 1. Redirects unauthenticated users to / (login)
// 2. Redirects authenticated users without a completed profile to /onboarding

import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useCurrentProfile } from '@/lib/hooks/useCurrentProfile';

export default function OnboardingGuard() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const { data: profile, isLoading: isLoadingProfile } = useCurrentProfile();

  // Show spinner while auth or profile is resolving
  if (isLoadingAuth || isLoadingProfile) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // Not logged in → send to login page
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Logged in but no profile or incomplete onboarding → onboarding flow
  if (!profile || !profile.onboardingComplete) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
