"use client";

import { useEffect, useState } from 'react';
import { useUser, initiateAnonymousSignIn, useAuth } from '@/firebase';
import { Dashboard } from '@/components/dashboard';
import { SplashScreen } from '@/components/splash-screen';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    if (!isUserLoading) {
      if (!user) {
        if (auth) {
          initiateAnonymousSignIn(auth);
        }
      } else {
        // User is logged in, hide splash after a delay
        const timer = setTimeout(() => {
          setShowSplash(false);
        }, 1500); // Show splash for at least 1.5 seconds
        return () => clearTimeout(timer);
      }
    }
  }, [user, isUserLoading, auth]);

  if (isUserLoading || showSplash || !user) {
    return <SplashScreen />;
  }

  return <Dashboard />;
}
