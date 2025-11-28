"use client";

import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ArrowUpCircle, ArrowDownCircle, IndianRupee } from "lucide-react";
import { cn } from "@/lib/utils";

type Transaction = {
  id: number;
  type: "Credit" | "Debit";
  amount: number;
  timestamp: string;
};

type LiveTransactionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const DURATION_MS = 4 * 60 * 1000; // 4 minutes
const INTERVAL_MS = 750; // 0.75 seconds

export function LiveTransactionDialog({ open, onOpenChange }: LiveTransactionDialogProps) {
  const [balance, setBalance] = useState(479523);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isActive, setIsActive] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };
  
  const addTransaction = () => {
    const type = Math.random() > 0.5 ? "Credit" : "Debit";
    const amount = Math.random() > 0.5 
      ? Math.floor(Math.random() * 900) + 100 // 3-digit
      : Math.floor(Math.random() * 9000) + 1000; // 4-digit

    setTransactions(prev => [
      {
        id: prev.length,
        type,
        amount,
        timestamp: new Date().toLocaleTimeString(),
      },
      ...prev,
    ]);

    setBalance(prev => (type === "Credit" ? prev + amount : prev - amount));
  };


  useEffect(() => {
    if (open && !isActive) {
      setIsActive(true);
      startTimeRef.current = Date.now();
      
      // Reset state for new session
      setBalance(479523);
      setTransactions([]);
      
      addTransaction(); // Add initial transaction
      
      intervalRef.current = setInterval(() => {
        if (startTimeRef.current && Date.now() - startTimeRef.current < DURATION_MS) {
          addTransaction();
        } else {
          setIsActive(false);
        }
      }, INTERVAL_MS);

    } else if (!open && isActive) {
      setIsActive(false);
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [open]);

   useEffect(() => {
    if (!isActive && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [isActive]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Live Transactions</DialogTitle>
            <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75", isActive ? "animate-ping" : "hidden")}></span>
                  <span className={cn("relative inline-flex rounded-full h-3 w-3", isActive ? "bg-green-500" : "bg-gray-400")}></span>
                </span>
                <span className="text-sm font-medium text-muted-foreground">Account Status: {isActive ? 'Active' : 'Inactive'}</span>
              </div>
          </div>
          <DialogDescription>
            Showing transaction activity.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
            <div className="flex flex-col items-center justify-center rounded-lg border p-4 space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Current Balance</p>
                <p className="text-3xl font-bold tracking-tight flex items-center">
                    <IndianRupee className="h-7 w-7 mr-1" /> 
                    {balance.toLocaleString('en-IN')}
                </p>
            </div>
            <ScrollArea className="h-72 w-full rounded-md border">
                <div className="p-4">
                    {transactions.length === 0 ? (
                        <p className="text-center text-sm text-muted-foreground">Waiting for transactions...</p>
                    ) : (
                        <div className="space-y-4">
                            {transactions.map((tx) => (
                                <div key={tx.id} className="flex items-center animate-in fade-in-0 slide-in-from-top-4 duration-500">
                                    <div className={cn("p-2 rounded-full mr-3", tx.type === 'Credit' ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900')}>
                                        {tx.type === "Credit" ? (
                                            <ArrowUpCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                                        ) : (
                                            <ArrowDownCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                                        )}
                                    </div>
                                    <div className="flex-grow">
                                        <p className="font-medium">{tx.type}</p>
                                        <p className="text-xs text-muted-foreground">{tx.timestamp}</p>
                                    </div>
                                    <div className={cn("font-semibold", tx.type === 'Credit' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
                                        {tx.type === "Credit" ? "+" : "-"}
                                        {formatCurrency(tx.amount)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
