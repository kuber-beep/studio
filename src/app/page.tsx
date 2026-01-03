
"use client";

import { useEffect } from 'react';
import { useUser, useFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Dashboard } from '@/components/dashboard';
import { SplashScreen } from '@/components/splash-screen';

export default function Home() {
  const { areServicesAvailable } = useFirebase();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Wait until Firebase services are ready and auth state is no longer loading.
    if (areServicesAvailable && !isUserLoading) {
      // If there's no real user, redirect to the login page.
      if (!user) {
        router.push('/login');
      }
    }
  }, [user, isUserLoading, router, areServicesAvailable]);

  // Show a splash screen while loading services or the user state.
  if (!areServicesAvailable || isUserLoading) {
    return <SplashScreen />;
  }
  
  // If we are authenticated, show the dashboard.
  if (user) {
    return <Dashboard />;
  }

  // If not loading and no user, the useEffect will trigger a redirect.
  // In the meantime, show a splash screen to prevent any content flash.
  return <SplashScreen />;
}
