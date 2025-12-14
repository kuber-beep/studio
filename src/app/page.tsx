"use client";

import { useEffect, useState } from 'react';
import { useUser, useAuth } from '@/firebase';
import { Dashboard } from '@/components/dashboard';
import { SplashScreen } from '@/components/splash-screen';
import LoginPage from './login/page';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
        setShowSplash(false);
    }, 1500); // Show splash for 1.5 seconds

    return () => clearTimeout(timer);
  }, []);

  if (isUserLoading || showSplash) {
    return <SplashScreen />;
  }

  if (!user) {
    return <LoginPage />;
  }

  return <Dashboard />;
}
