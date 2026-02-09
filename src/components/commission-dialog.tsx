
"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Percent, IndianRupee, Info, ShieldCheck } from "lucide-react";

type CommissionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onWithdrawCommission: () => void;
  fundType: string | null;
  verificationStatus: 'pending' | 'verified' | 'declined';
};

const ANIMATION_DURATION_MS = 3600 * 1000; // 1 hour
const INTERVAL_MS = 500; // 0.5 seconds
const START_DELAY_MS = 2000; // 2 seconds

export function CommissionDialog({ open, onOpenChange, onWithdrawCommission, fundType, verificationStatus }: CommissionDialogProps) {
  const [commission, setCommission] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleWithdrawClick = () => {
    onOpenChange(false);
    onWithdrawCommission();
  };

  const getCommissionRate = () => {
    switch (fundType) {
      case "Gaming Fund":
        return "15%";
      case "Mixing Fund":
        return "25%";
      case "Stock Fund":
        return "30%";
      case "Political Fund":
        return "30%";
      default:
        return "N/A"; // Show N/A if no account/fund type is selected
    }
  };
  
  useEffect(() => {
    if (open && fundType && verificationStatus === 'verified') {
      setCommission(0);
      
      timeoutRef.current = setTimeout(() => {
        const startTime = Date.now();
        const targetAmount = 10000000;

        const addAmount = () => {
          const elapsedTime = Date.now() - startTime;
          if (elapsedTime < ANIMATION_DURATION_MS) {
              const progress = elapsedTime / ANIMATION_DURATION_MS;
              const currentTarget = progress * targetAmount;
              // To make it feel more organic, we add a small random factor but keep it close to the target
              const randomFactor = (Math.random() - 0.25) * (targetAmount / (ANIMATION_DURATION_MS / INTERVAL_MS) * 0.5);
              const nextCommission = Math.max(commission, currentTarget + randomFactor);

              setCommission(prevCommission => Math.min(targetAmount, Math.max(prevCommission, nextCommission)));

          } else {
            setCommission(targetAmount); // Ensure it reaches the final target
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
          }
        };

        addAmount(); // Start immediately after delay

        intervalRef.current = setInterval(addAmount, INTERVAL_MS);
      }, START_DELAY_MS);

    } else {
      setCommission(0); // Reset if dialog is closed or no fundType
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
          <DialogTitle>My Commission</DialogTitle>
          <DialogDescription>
            Here are the details of your commission earnings.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {!fundType ? (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/50 p-6 rounded-lg">
                <Info className="h-8 w-8 mb-3" />
                <p className="font-semibold">No Account Added</p>
                <p className="text-sm">Please add a bank account to view and withdraw your commission.</p>
            </div>
          ) : verificationStatus === 'pending' ? (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/50 p-6 rounded-lg">
              <ShieldCheck className="h-8 w-8 mb-3 text-orange-400" />
              <p className="font-semibold">Account Verification Pending</p>
              <p className="text-sm">Your account is under review. This can take up to 48 hours. Please check back later.</p>
            </div>
          ) : verificationStatus === 'declined' ? (
            <div className="flex flex-col items-center justify-center text-center text-muted-foreground bg-red-500/10 border border-red-500/50 p-6 rounded-lg">
                <Info className="h-8 w-8 mb-3 text-red-400" />
                <p className="font-semibold text-red-300">Verification Failed</p>
                <p className="text-sm text-red-300/80">Your bank has declined the transaction. Use the 'Edit Account' button on the dashboard to resubmit.</p>
            </div>
          ) : (
            <>
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                    <div className="p-2 bg-muted rounded-md">
                        <IndianRupee className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Commission</p>
                        <p className="text-xl font-bold">
                        {commission.toLocaleString('en-IN', {
                            style: 'currency',
                            currency: 'INR',
                            minimumFractionDigits: 2,
                        })}
                        </p>
                    </div>
                    </div>
                </div>
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                    <div className="p-2 bg-muted rounded-md">
                        <Percent className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Commission Rate</p>
                        <p className="text-xl font-bold">{getCommissionRate()}</p>
                    </div>
                    </div>
                </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button onClick={handleWithdrawClick} className="w-full" disabled={!fundType || verificationStatus !== 'verified'}>Withdraw Commission</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

    
