"use client";

import { Wallet } from 'lucide-react';

export function SplashScreen() {
  return (
    <div
      className="flex flex-col items-center justify-center h-screen w-screen bg-background animate-in fade-in duration-1000"
      aria-label="Loading Indepay"
      role="status"
    >
      <div className="flex items-center justify-center gap-4 text-primary animate-pulse">
        <Wallet className="h-16 w-16" />
        <span className="text-5xl font-bold tracking-tighter">Indepay</span>
      </div>
    </div>
  );
}
