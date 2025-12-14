
"use client";

import { Wallet } from 'lucide-react';

const ClownMask = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-24 w-24 text-primary-foreground"
  >
    <path d="M12 2a10 10 0 1 0 10 10" />
    <path d="M12 2a10 10 0 1 0 0 20" />
    <path d="M12 12a10 10 0 1 0 0-20" />
    <path d="M12 12a10 10 0 1 0 0 20" />
    <path d="M12 22A10 10 0 0 0 12 2" />
    <path d="M12 2a10 10 0 0 0 0 20" />
    <path d="M12 2v20" />
    <path d="M22 12H2" />
    <path d="m7 14c.5-1 2-2 5-2s4.5 1 5 2" />
    <path d="M8 9h.01" />
    <path d="M16 9h.01" />
    <path d="M12 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
  </svg>
);

const Balloon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className="h-20 w-20 text-red-500"
    >
        <path d="M12 20a6 6 0 0 0 6-6c0-4-6-12-6-12s-6 8-6 12a6 6 0 0 0 6 6Z"/>
        <path d="m12 20 1-4"/>
    </svg>
);


export function SplashScreen() {
  return (
    <div
      className="flex items-center justify-center h-screen w-screen bg-black overflow-hidden relative"
      aria-label="Loading KUBER PANEL"
      role="status"
    >
      {/* The Door */}
      <div 
        className="absolute w-[200px] h-[400px] bg-neutral-900 border-4 border-neutral-700 origin-left"
        style={{ animation: 'door-open 1.5s ease-out 0.5s forwards' }}
      >
         {/* Door Handle */}
        <div className="absolute top-1/2 -translate-y-1/2 right-4 w-3 h-3 rounded-full bg-yellow-600"></div>
      </div>
      
      {/* The Light */}
      <div 
        className="absolute w-px h-px rounded-full bg-primary"
        style={{ animation: 'light-appear 2s ease-in 1s forwards' }}
      ></div>

      {/* The Man/Clown */}
      <div 
        className="absolute z-10"
        style={{ animation: 'clown-appear 1s ease-out 2.5s forwards' }}
      >
        <ClownMask />
      </div>
      
      {/* The Balloon */}
       <div 
        className="absolute z-20"
        style={{ animation: 'balloon-throw 1.5s ease-out 3.5s forwards' }}
      >
        <Balloon />
      </div>

      {/* Final Logo */}
      <div 
        className="absolute z-30 flex flex-col items-center justify-center gap-6 opacity-0"
        style={{ animation: 'logo-appear 1s ease-out 4.5s forwards' }}
      >
        <Wallet className="h-20 w-20 text-primary animate-text-glow" />
        <span className="text-5xl font-bold tracking-tighter text-primary animate-text-glow">KUBER PANEL</span>
      </div>
    </div>
  );
}

    