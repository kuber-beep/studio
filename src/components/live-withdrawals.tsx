
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { IndianRupee } from 'lucide-react';
import { cn } from '@/lib/utils';

// --- Data for simulation ---
const firstNames = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan", "Rohan", "Priya", "Ananya", "Diya", "Saanvi"];
const lastNames = ["Sharma", "Verma", "Gupta", "Singh", "Kumar", "Patel", "Shah", "Mehta", "Joshi", "Reddy", "Naidu", "Rao"];

// --- Helper Functions ---
const getRandomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getRandomAmount = () => Math.floor(Math.random() * 9000) + 1000; // 4-digit amount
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
type Withdrawal = {
  id: number;
  name: string;
  initials: string;
  amount: number;
  timestamp: number;
};

// --- Component ---
export function LiveWithdrawals() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);

  useEffect(() => {
    // Function to add a new withdrawal
    const addWithdrawal = () => {
      const firstName = getRandomItem(firstNames);
      const lastName = getRandomItem(lastNames);
      const name = `${firstName} ${lastName}`;
      const initials = `${firstName[0]}${lastName[0]}`;

      const newWithdrawal: Withdrawal = {
        id: Date.now() + Math.random(),
        name,
        initials,
        amount: getRandomAmount(),
        timestamp: Date.now(),
      };

      setWithdrawals(prev => [newWithdrawal, ...prev.slice(0, 5)]); // Keep a list of the last 6 withdrawals
    };

    // Initial populate with a delay to make it look like they're coming in live
    const initialItems: Withdrawal[] = [];
    for(let i = 5; i >= 0; i--) {
        const firstName = getRandomItem(firstNames);
        const lastName = getRandomItem(lastNames);
        initialItems.push({
            id: Date.now() + Math.random() * (i+1),
            name: `${firstName} ${lastName}`,
            initials: `${firstName[0]}${lastName[0]}`,
            amount: getRandomAmount(),
            timestamp: Date.now() - (i * 5000 + Math.random() * 2000), // space them out in time
        });
    }
    setWithdrawals(initialItems);


    // Add a new withdrawal every few seconds
    const interval = setInterval(addWithdrawal, 4500);

    return () => clearInterval(interval);
  }, []);
  
  useEffect(() => {
    // This timer ensures the "time ago" text updates every second
    const timer = setInterval(() => {
        setWithdrawals(prev => [...prev]); // force re-render
    }, 1000);
    return () => clearInterval(timer);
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
