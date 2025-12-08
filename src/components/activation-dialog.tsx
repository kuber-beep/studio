
"use client";

import { useState } from "react";
import Image from "next/image";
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
import { ShieldCheck } from "lucide-react";

type ActivationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onActivate: (code: string) => void;
};

// This is your manually specified QR code containing the activation code: 272903
const QR_CODE_URL = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=272903";

export function ActivationDialog({ open, onOpenChange, onActivate }: ActivationDialogProps) {
  const [code, setCode] = useState("");

  const handleActivateClick = () => {
    onActivate(code);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background">
        <DialogHeader>
          <DialogTitle>Account Activation</DialogTitle>
          <DialogDescription>
            Scan the QR code with your authenticator app or camera, then enter the activation code below to unlock all features.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="flex items-center justify-center rounded-lg bg-white p-4">
            <Image
              src={QR_CODE_URL}
              alt="Activation QR Code"
              width={200}
              height={200}
              data-ai-hint="qr code"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="activation-code">Activation Code</Label>
            <div className="relative">
                <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                id="activation-code"
                type="text"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="pl-10"
                />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleActivateClick} className="w-full">Activate Account</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
