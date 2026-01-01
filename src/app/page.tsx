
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
    // If the authentication state is no longer loading and there's no real user,
    // redirect to the login page.
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  // Show a splash screen while loading the user state.
  if (isUserLoading) {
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
