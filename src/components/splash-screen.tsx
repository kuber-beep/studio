"use client";

import { Wallet } from 'lucide-react';

export function SplashScreen() {
  return (
    <div
      className="flex flex-col items-center justify-center h-screen w-screen bg-background"
      aria-label="Loading KUBER PANEL"
      role="status"
    >
      <div className="flex items-center justify-center gap-4 text-primary animate-in fade-in-0 zoom-in-75 duration-1000">
        <Wallet className="h-16 w-16" />
        <span className="text-5xl font-bold tracking-tighter">KUBER PANEL</span>
      </div>
    </div>
  );
}
