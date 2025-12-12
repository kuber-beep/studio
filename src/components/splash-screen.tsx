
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
        <Wallet className="h-20 w-20 text-primary" />
        <span className="text-5xl font-bold tracking-tighter text-primary">KUBER PANEL</span>
      </div>
    </div>
  );
}
