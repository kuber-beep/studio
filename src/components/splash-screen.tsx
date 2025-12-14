
"use client";

import { Wallet } from "lucide-react";

export function SplashScreen() {
  return (
    <div
      className="flex flex-col items-center justify-center h-screen w-screen bg-background overflow-hidden"
      aria-label="Loading KUBER PANEL"
      role="status"
    >
      <div className="relative flex items-center justify-center">
        {/* Ripple effect */}
        <div className="absolute h-64 w-64 rounded-full bg-primary/5 animate-ripple-effect [animation-delay:-0.3s]"></div>
        <div className="absolute h-48 w-48 rounded-full bg-primary/10 animate-ripple-effect [animation-delay:-0.2s]"></div>
        <div className="absolute h-32 w-32 rounded-full bg-primary/20 animate-ripple-effect [animation-delay:-0.1s]"></div>

        <div className="relative flex items-center justify-center mb-6 bg-background rounded-full p-4">
          <Wallet className="h-16 w-16 text-primary animate-pulse" />
        </div>
      </div>
      <span className="text-3xl font-bold tracking-tighter text-foreground z-10">
        KUBER PANEL
      </span>
      <p className="text-muted-foreground mt-2 z-10 animate-text-glow-subtle">
        Initializing...
      </p>
    </div>
  );
}
