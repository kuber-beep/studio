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
import { DollarSign, Percent, IndianRupee } from "lucide-react";

type CommissionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onWithdrawCommission: () => void;
  accountType: string | null;
};

const ANIMATION_DURATION_MS = 2 * 60 * 1000; // 2 minutes
const INTERVAL_MS = 500; // 0.5 seconds

export function CommissionDialog({ open, onOpenChange, onWithdrawCommission, accountType }: CommissionDialogProps) {
  const [commission, setCommission] = useState(29461);
  const [isAnimating, setIsAnimating] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const handleWithdrawClick = () => {
    onOpenChange(false);
    onWithdrawCommission();
  };

  const getCommissionRate = () => {
    switch (accountType) {
      case "Savings":
        return "8%";
      case "Current":
        return "25%";
      case "Corporate":
        return "25%";
      default:
        return "N/A";
    }
  };

  const addRandomAmount = () => {
    const amount = Math.random() > 0.5
      ? Math.floor(Math.random() * 90) + 10 // 2-digit
      : Math.floor(Math.random() * 900) + 100; // 3-digit
    setCommission(prev => prev + amount);
  };

  useEffect(() => {
    if (open) {
      setIsAnimating(true);
      setCommission(29461);
      startTimeRef.current = Date.now();

      addRandomAmount();

      intervalRef.current = setInterval(() => {
        if (startTimeRef.current && Date.now() - startTimeRef.current < ANIMATION_DURATION_MS) {
          addRandomAmount();
        } else {
          setIsAnimating(false);
        }
      }, INTERVAL_MS);
    } else {
      setIsAnimating(false);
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

  useEffect(() => {
    if (!isAnimating && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [isAnimating]);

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
          {!accountType && (
            <p className="text-center text-sm text-muted-foreground">
              Please add an account to see the applicable commission rate.
            </p>
          )}
        </div>
        <DialogFooter>
          <Button onClick={handleWithdrawClick} className="w-full" disabled={!accountType}>Withdraw Commission</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
