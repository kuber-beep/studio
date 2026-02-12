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
import { ArrowUpCircle, ArrowDownCircle, IndianRupee, Info, ShieldCheck } from "lucide-react";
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
  fundType: string | null;
  verificationStatus: 'pending' | 'verified' | 'declined';
};

const DURATION_MS = 3600 * 1000; // 1 hour
const INTERVAL_MS = 375; // 0.375 seconds
const START_DELAY_MS = 100; // Reduced delay to start animation faster

export function LiveTransactionDialog({ open, onOpenChange, fundType, verificationStatus }: LiveTransactionDialogProps) {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  useEffect(() => {
    if (open && verificationStatus === 'verified') {
      // Initialize with a random 6-digit balance
      setBalance(0);
      setTransactions([]);
      
      timeoutRef.current = setTimeout(() => {
        const addTransaction = () => {
          // Favor credit slightly to ensure overall increase
          const type = Math.random() > 0.4 ? "Credit" : "Debit";
          
          let amount;
          if (fundType === "Gaming Fund") {
              amount = Math.floor(Math.random() * 900) + 100; // 3-digit random amount
          } else {
              amount = Math.floor(Math.random() * 9000) + 1000; // 4-digit random amount
          }

          setBalance(prevBalance => {
              const newBalance = type === "Credit" ? prevBalance + amount : prevBalance - amount;
              // Ensure balance doesn't drop below zero in this animation model
              return Math.max(0, newBalance); 
          });
          
          setTransactions(prev => {
            const newTransaction = {
              id: (prev[0]?.id || 0) + 1,
              type,
              amount,
              timestamp: new Date().toLocaleTimeString(),
            };
            // Keep the list of transactions from getting too long
            return [newTransaction, ...prev].slice(0, 50);
          });
        };
        
        addTransaction(); // Run once immediately

        intervalRef.current = setInterval(addTransaction, INTERVAL_MS);

        // Stop after a long duration
        setTimeout(() => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }, DURATION_MS);

      }, START_DELAY_MS);

    } else {
      // Reset state when dialog is closed or not verified
      setBalance(0);
      setTransactions([]);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      // Cleanup on unmount or when dependencies change
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [open, fundType, verificationStatus]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Live Fund Activity</DialogTitle>
             <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className={cn("absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75", verificationStatus === 'verified' ? "animate-ping" : "")}></span>
                  <span className={cn("relative inline-flex rounded-full h-3 w-3", verificationStatus === 'verified' ? "bg-green-500" : "bg-gray-400")}></span>
                </span>
                <span className="text-sm font-medium text-muted-foreground">Status: {verificationStatus === 'verified' ? 'Active' : 'Inactive'}</span>
              </div>
          </div>
          <DialogDescription>
            {verificationStatus === 'verified' ? "Showing live transaction activity." : "Add and verify a bank account to start."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
            {verificationStatus === 'verified' ? (
                 <>
                    <div className="flex flex-col items-center justify-center rounded-lg border p-4 space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">Current Balance</p>
                        <p className="text-3xl font-bold tracking-tight flex items-center">
                            <IndianRupee className="h-7 w-7 mr-1" /> 
                            {balance.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </p>
                    </div>
                    <ScrollArea className="h-72 w-full rounded-md border">
                        <div className="p-4">
                            {transactions.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center text-sm text-muted-foreground">
                                    <p>Waiting for transactions...</p>
                                </div>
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
                </>
            ) : verificationStatus === 'pending' ? (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/50 p-10 rounded-lg">
                  <ShieldCheck className="h-10 w-10 mb-4 text-orange-400" />
                  <p className="font-semibold">Account Verification Pending</p>
                  <p className="text-sm">Live activity will be available after your account is verified. This can take up to 48 hours.</p>
                </div>
            ) : verificationStatus === 'declined' ? (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground bg-red-500/10 border border-red-500/50 p-10 rounded-lg">
                    <Info className="h-10 w-10 mb-4 text-red-400" />
                    <p className="font-semibold text-red-300">Verification Failed</p>
                    <p className="text-sm text-red-300/80">Your bank has declined the transaction, so live activity is unavailable. Please use the 'Edit Account' button on the dashboard to try again.</p>
                </div>
            ) : (
                 <div className="flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/50 p-10 rounded-lg">
                    <Info className="h-10 w-10 mb-4" />
                    <p className="font-semibold">No Account Added</p>
                    <p className="text-sm">Please add a bank account to view live fund activity.</p>
                </div>
            )}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)} variant="outline" className="w-full">Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
