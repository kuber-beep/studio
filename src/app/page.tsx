
"use client";

import { useEffect } from 'react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Dashboard } from '@/components/dashboard';
import { SplashScreen } from '@/components/splash-screen';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // If the authentication state is no longer loading and there's no real user (or they are anonymous),
    // redirect to the login page. This consolidates the check.
    if (!isUserLoading && (!user || user.isAnonymous)) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  // Show a splash screen while loading.
  if (isUserLoading) {
    return <SplashScreen />;
  }
  
  // If we are authenticated, show the dashboard.
  if (user && !user.isAnonymous) {
    return <Dashboard />;
  }

  // Fallback to a loader while redirecting or if in an intermediate state.
  return <SplashScreen />;
}
