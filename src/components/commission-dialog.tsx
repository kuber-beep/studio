"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { DollarSign, Percent } from "lucide-react";

type CommissionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onWithdrawCommission: () => void;
  accountType: string | null;
};

export function CommissionDialog({ open, onOpenChange, onWithdrawCommission, accountType }: CommissionDialogProps) {

  const handleWithdrawClick = () => {
    onOpenChange(false);
    onWithdrawCommission();
  }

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
                <DollarSign className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Commission</p>
                <p className="text-xl font-bold">$1,250.00</p>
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
