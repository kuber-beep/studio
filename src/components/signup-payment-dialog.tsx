
'use client';

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { IndianRupee, Info, Sparkles } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type SignupPaymentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProceed: () => void;
};

const UPI_URIS = [
  "upi://pay?pa=rajathakrrr@ptyes&pn=Mr%20Phaijan%20%20Phaijan",
  "upi://pay?pa=kuberservice4444@ibl&pn=Mr%20Phaijan%20%20Phaijan&mc=0000&mode=02&purpose=00",
  "upi://pay?pa=v55026334@okhdfcbank&pn=Venom&aid=uGICAgOD_qNijYg"
];

const FUNDS = [
  { id: "gaming", name: "Gaming Fund", price: 5000 },
  { id: "mixed", name: "Mixed Fund", price: 7000 },
  { id: "political", name: "Political Fund", price: 8000 },
  { id: "stock", name: "Stock Fund", price: 8000 },
  { id: "all", name: "All Funds", price: 10000 },
];

export function SignupPaymentDialog({ open, onOpenChange, onProceed }: SignupPaymentDialogProps) {
  const [selectedFund, setSelectedFund] = useState("gaming");
  const [qrIndex, setQrIndex] = useState(0);

  const currentPrice = useMemo(() => {
    return FUNDS.find(f => f.id === selectedFund)?.price || 0;
  }, [selectedFund]);

  const qrUrl = useMemo(() => {
    const baseUri = UPI_URIS[qrIndex];
    // Include fixed amount in URI
    const fullUri = `${baseUri}&am=${currentPrice}&cu=INR`;
    const encodedUri = encodeURIComponent(fullUri);
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUri}`;
  }, [qrIndex, currentPrice]);

  useEffect(() => {
    if (!open) return;
    const interval = setInterval(() => {
      setQrIndex((prev) => (prev + 1) % UPI_URIS.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-background max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Activation Payment
          </DialogTitle>
          <DialogDescription>
            Select your fund type and complete the payment to receive your invitation code.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label className="text-sm font-semibold">Select Fund Type</Label>
            <RadioGroup value={selectedFund} onValueChange={setSelectedFund} className="grid grid-cols-1 gap-2">
              {FUNDS.map((fund) => (
                <div
                  key={fund.id}
                  className={cn(
                    "flex items-center justify-between space-x-2 border rounded-lg p-3 transition-colors cursor-pointer",
                    selectedFund === fund.id ? "bg-primary/5 border-primary" : "hover:bg-muted/50"
                  )}
                  onClick={() => setSelectedFund(fund.id)}
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value={fund.id} id={fund.id} />
                    <Label htmlFor={fund.id} className="font-medium cursor-pointer">{fund.name}</Label>
                  </div>
                  <span className="font-bold text-primary">₹{fund.price.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </RadioGroup>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-muted/30 rounded-xl border border-dashed border-primary/30">
            <div className="text-center mb-4">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold mb-1">Total Amount Payable</p>
              <div className="text-2xl sm:text-3xl font-black text-primary flex items-center justify-center gap-1">
                <IndianRupee className="h-5 w-5 sm:h-6 sm:w-6" />
                {currentPrice.toLocaleString('en-IN')}
              </div>
            </div>

            <div className="relative p-2 bg-white rounded-lg shadow-inner">
               <Image 
                src={qrUrl}
                alt="Payment QR Code"
                width={200}
                height={200}
                className="rounded-sm max-w-full h-auto"
                unoptimized
              />
            </div>
            
            <p className="mt-4 text-[10px] text-muted-foreground text-center">
              Scan with any UPI App (GPay, PhonePe, Paytm)
            </p>
          </div>

          <a 
            href="https://t.me/+Z4JPfmqT6AoyOTE9" 
            target="_blank" 
            rel="noopener noreferrer"
            className="block group no-underline"
          >
            <div className="bg-destructive border border-destructive/50 p-3 rounded-lg flex gap-3 items-start animate-blink shadow-[0_0_15px_rgba(239,68,68,0.5)] transition-all group-hover:shadow-[0_0_25px_rgba(239,68,68,0.7)]">
              <Info className="h-5 w-5 text-destructive-foreground shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-black text-destructive-foreground leading-tight uppercase tracking-wide">
                NOTE: Must Contact Administrator Before Making Payment.
              </p>
            </div>
          </a>
        </div>

        <DialogFooter>
          <Button 
            onClick={onProceed} 
            className="w-full h-12 text-base sm:text-lg font-bold shadow-lg hover:shadow-primary/20 transition-all"
          >
            I Have Paid - Proceed
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
