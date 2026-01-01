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
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return <SplashScreen />;
  }

  // Handle anonymous users after initial auth check is complete.
  if (user.isAnonymous) {
      router.push('/login');
      return <SplashScreen />; // Or a different loading component
  }

  return <Dashboard />;
}
