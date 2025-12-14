"use client";

import { useEffect } from 'react';
import { useAuth, useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Dashboard } from '@/components/dashboard';
import { SplashScreen } from '@/components/splash-screen';
import { signInAnonymously } from 'firebase/auth';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  useEffect(() => {
    if (!isUserLoading && !user && auth) {
      signInAnonymously(auth).catch((error) => {
        console.error("Anonymous sign-in failed:", error);
      });
    }
  }, [user, isUserLoading, auth]);

  if (isUserLoading || !user) {
    return <SplashScreen />;
  }

  return <Dashboard />;
}
