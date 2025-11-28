"use client";

import { useState, useEffect } from 'react';
import { SplashScreen } from '@/components/splash-screen';
import { Dashboard } from '@/components/dashboard';

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500); // Show splash for 2.5 seconds

    return () => clearTimeout(timer);
  }, []);

  return showSplash ? <SplashScreen /> : <Dashboard />;
}
