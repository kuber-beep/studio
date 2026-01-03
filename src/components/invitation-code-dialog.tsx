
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
import { ShieldQuestion } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type InvitationCodeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (code: string) => void;
};

export function InvitationCodeDialog({ open, onOpenChange, onSubmit }: InvitationCodeDialogProps) {
  const [code, setCode] = useState("");
  const { toast } = useToast();

  const handleSubmit = () => {
    if (code.trim().length === 0) {
      toast({
        variant: "destructive",
        title: "Input Required",
        description: "Please enter an invitation code.",
      });
      return;
    }
    onSubmit(code);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background">
        <DialogHeader>
          <DialogTitle>Invitation Code Required</DialogTitle>
          <DialogDescription>
            Please enter the invitation code to create an account.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="invitation-code">Invitation Code</Label>
            <div className="relative">
              <ShieldQuestion className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="invitation-code"
                placeholder="Enter your code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} className="w-full">Submit</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
