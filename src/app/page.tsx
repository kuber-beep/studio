"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Dashboard } from '@/components/dashboard';
import { SplashScreen } from '@/components/splash-screen';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Determine when to redirect
    if (!isUserLoading) {
      if (!user) {
        router.push('/login');
      } else {
        // User is logged in, hide splash after a delay
        const timer = setTimeout(() => {
          setShowSplash(false);
        }, 1500); // Show splash for at least 1.5 seconds
        return () => clearTimeout(timer);
      }
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || showSplash || !user) {
    return <SplashScreen />;
  }

  return <Dashboard />;
}
