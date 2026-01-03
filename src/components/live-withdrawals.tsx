
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { IndianRupee } from 'lucide-react';
import { cn } from '@/lib/utils';

// --- Time Helper ---
const timeUnits = [
    { unit: 's', limit: 60, factor: 1 },
    { unit: 'm', limit: 3600, factor: 60 },
    { unit: 'h', limit: 86400, factor: 3600 },
] as const;

function formatTimeAgo(seconds: number) {
  for (let i = 0; i < timeUnits.length; i++) {
    const unitInfo = timeUnits[i];
    if (seconds < unitInfo.limit) {
      const value = Math.floor(seconds / unitInfo.factor);
      return `${value}${unitInfo.unit} ago`;
    }
  }
  return `${Math.floor(seconds / 86400)}d ago`;
}

// --- Type Definitions ---
export type Withdrawal = {
  id: number;
  name: string;
  initials: string;
  amount: number;
  timestamp: number;
};

type LiveWithdrawalsProps = {
  withdrawals: Withdrawal[];
};


// --- Component ---
export function LiveWithdrawals({ withdrawals }: LiveWithdrawalsProps) {
  // We need a state to force re-renders for the time ago text
  const [, setTimer] = useState(Date.now());

  useEffect(() => {
    // This timer ensures the "time ago" text updates every second
    const interval = setInterval(() => {
        setTimer(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);


  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow">
      <CardHeader>
        <CardTitle>Live Withdrawals</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {withdrawals.length > 0 ? (
            withdrawals.map((item) => {
              const secondsAgo = (Date.now() - item.timestamp) / 1000;
              return (
                <div 
                  key={item.id} 
                  className="flex items-center gap-4 p-2 rounded-lg transition-all hover:bg-muted/50 animate-in fade-in-0 slide-in-from-top-5 duration-500"
                >
                  <Avatar className="h-9 w-9">
                    <AvatarFallback>{item.initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-grow">
                    <p className="font-semibold text-sm">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{formatTimeAgo(secondsAgo)}</p>
                  </div>
                  <div className="font-bold text-sm flex items-center text-foreground">
                    <IndianRupee className="h-3.5 w-3.5 mr-0.5 text-muted-foreground" />
                    {item.amount.toLocaleString('en-IN')}
                  </div>
                </div>
              )
            })
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">Waiting for activity...</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
