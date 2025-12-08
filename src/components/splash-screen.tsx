"use client";

import { Wallet } from 'lucide-react';

export function SplashScreen() {
  return (
    <div
      className="flex items-center justify-center h-screen w-screen bg-background overflow-hidden"
      aria-label="Loading KUBER PANEL"
      role="status"
    >
      <div className="flex flex-col items-center justify-center gap-6">
        <div className="animate-splash-pulse">
            <Wallet className="h-20 w-20 text-primary" />
        </div>
        <div className="animate-in fade-in-0 slide-in-from-bottom-10 delay-500 duration-1000">
            <span className="text-5xl font-bold tracking-tighter text-primary">KUBER PANEL</span>
        </div>
      </div>
    </div>
  );
}
