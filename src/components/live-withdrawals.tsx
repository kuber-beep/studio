
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { IndianRupee, Landmark } from 'lucide-react';
import { Badge } from './ui/badge';

// --- Time Helper ---
const timeUnits = [
    { unit: 's', limit: 60, factor: 1 },
    { unit: 'm', limit: 3600, factor: 60 },
    { unit: 'h', limit: 86400, factor: 3600 },
] as const;

function formatTimeAgo(seconds: number) {
  if (seconds < 2) return `just now`;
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
export type TransactionMethod = "IMPS" | "NEFT";

export type Withdrawal = {
  id: number;
  name: string;
  initials: string;
  amount: number;
  timestamp: number;
  bank: string;
  method: TransactionMethod;
};

type LiveWithdrawalsProps = {
  withdrawals: Withdrawal[];
};

// --- Component ---
export function LiveWithdrawals({ withdrawals }: LiveWithdrawalsProps) {
  const [currentTime, setCurrentTime] = useState<number | null>(null);

  useEffect(() => {
    setCurrentTime(Date.now());
    const interval = setInterval(() => {
        setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <span>Live Withdrawals</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {withdrawals.length > 0 ? (
            withdrawals.map((item) => {
              const secondsAgo = currentTime !== null ? (currentTime - item.timestamp) / 1000 : 0;
              return (
                <div 
                  key={item.id} 
                  className="flex items-center gap-3 sm:gap-4 p-2 rounded-lg transition-all hover:bg-muted/50 animate-in fade-in-0 slide-in-from-top-5 duration-500"
                >
                  <Avatar className="h-8 w-8 sm:h-9 sm:w-9">
                    <AvatarFallback className="text-xs">{item.initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-grow grid gap-0.5">
                    <p className="font-semibold text-xs sm:text-sm leading-tight truncate max-w-[100px] sm:max-w-none">{item.name}</p>
                    <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-muted-foreground">
                        <Landmark className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                        <span className="truncate">{item.bank}</span>
                        <Badge variant="outline" className="text-[8px] sm:text-[10px] px-1 h-4">{item.method}</Badge>
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <div className="font-bold text-xs sm:text-sm flex items-center text-foreground">
                        <IndianRupee className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-0.5 text-muted-foreground" />
                        {item.amount.toLocaleString('en-IN')}
                    </div>
                    {currentTime !== null ? (
                       <p className="text-[10px] sm:text-xs text-muted-foreground">{formatTimeAgo(secondsAgo)}</p>
                    ) : (
                       <p className="text-[10px] sm:text-xs text-muted-foreground">...</p>
                    )}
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
