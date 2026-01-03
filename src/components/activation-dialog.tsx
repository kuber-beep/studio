
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Key } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type ActivationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onActivate: (code: string) => void;
};

export function ActivationDialog({ open, onOpenChange, onActivate }: ActivationDialogProps) {
  const [code, setCode] = useState("");
  const { toast } = useToast();

  const handleSubmit = () => {
    if (code.trim().length === 0) {
      toast({
        variant: "destructive",
        title: "Input Required",
        description: "Please enter your activation code.",
      });
      return;
    }
    onActivate(code);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background">
        <DialogHeader>
          <DialogTitle>Account Activation</DialogTitle>
          <DialogDescription>
            Enter your activation code below to unlock all features.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="activation-code">Activation Code</Label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="activation-code"
                placeholder="Enter your 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} className="w-full">Activate Account</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
