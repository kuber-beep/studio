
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
import { Percent, IndianRupee } from "lucide-react";

type CommissionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onWithdrawCommission: () => void;
  fundType: string | null;
};

const ANIMATION_DURATION_MS = 60 * 60 * 1000; // 1 hour
const INTERVAL_MS = 500; // 0.5 seconds

export function CommissionDialog({ open, onOpenChange, onWithdrawCommission, fundType }: CommissionDialogProps) {
  const [commission, setCommission] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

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
    if (open) {
      setCommission(0);
      const startTime = Date.now();
      const targetAmount = 10000000;
      const totalIntervals = ANIMATION_DURATION_MS / INTERVAL_MS;

      const addAmount = () => {
        const elapsedTime = Date.now() - startTime;
        if (elapsedTime < ANIMATION_DURATION_MS) {
            const progress = elapsedTime / ANIMATION_DURATION_MS;
            const currentTarget = progress * targetAmount;
            
            // Add a variable amount to simulate randomness but stay on track
            const nextVal = Math.min(targetAmount, commission + (targetAmount / totalIntervals) * (Math.random() + 0.5));
            setCommission(Math.min(targetAmount, nextVal));

        } else {
          setCommission(targetAmount); // Ensure it reaches the target
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
        }
      };

      addAmount(); // Start immediately

      intervalRef.current = setInterval(addAmount, INTERVAL_MS);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [open]);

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
        </div>
        <DialogFooter>
          <Button onClick={handleWithdrawClick} className="w-full" disabled={!fundType}>Withdraw Commission</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
