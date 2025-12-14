
"use client";

import { Wallet } from "lucide-react";
import { useEffect, useState } from "react";

export function SplashScreen() {
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="flex flex-col items-center justify-center h-screen w-screen bg-background"
      aria-label="Loading KUBER PANEL"
      role="status"
    >
      <div className="relative flex items-center justify-center mb-6">
        <div className="absolute h-24 w-24 bg-primary/20 rounded-full animate-ping"></div>
        <Wallet className="h-16 w-16 text-primary animate-pulse" />
      </div>
      <span className="text-3xl font-bold tracking-tighter text-foreground">
        KUBER PANEL
      </span>
      <p className="text-muted-foreground mt-2">
        Initializing{dots}
      </p>
    </div>
  );
}
