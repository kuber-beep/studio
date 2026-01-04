
"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { IndianRupee, Loader2, Upload, QrCode, Info, Gamepad2, Layers, LineChart, Vote } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { MASTER_DEPOSIT_QR_CODE_URL } from "@/lib/app-config";
import { ScrollArea } from "./ui/scroll-area";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  amount: z.coerce.number().positive({ message: "Amount must be positive." }).min(100, { message: "Minimum deposit is ₹100." }),
  paymentProof: z.any().refine(file => file instanceof File, {
    message: "A payment proof image is required.",
  }),
});

type PaymentGatewayDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeposit: (amount: number) => void;
  qrCodeUrl?: string | null;
};

const fundActivationCosts = [
    { name: "Gaming Fund", price: "5,000", icon: Gamepad2 },
    { name: "Mixed Fund", price: "7,000", icon: Layers },
    { name: "Stock Fund", price: "8,000", icon: LineChart },
    { name: "Political Fund", price: "8,000", icon: Vote },
];

export function PaymentGatewayDialog({ open, onOpenChange, onDeposit, qrCodeUrl }: PaymentGatewayDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: undefined,
      paymentProof: undefined,
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 2 * 1024 * 1024) { // 2MB limit
        form.setError("paymentProof", { type: "manual", message: "File must be smaller than 2MB." });
        return;
      }
      form.setValue("paymentProof", selectedFile);
      form.clearErrors("paymentProof");
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const resetDialog = () => {
    form.reset();
    setPreview(null);
    setIsLoading(false);
  };
  
  const handleOpenChangeWithReset = (isOpen: boolean) => {
    if (!isOpen) {
        resetDialog();
    }
    onOpenChange(isOpen);
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    // Simulate a network request
    setTimeout(() => {
      setIsLoading(false);
      onDeposit(values.amount);
      handleOpenChangeWithReset(false);
    }, 2000);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChangeWithReset}>
      <DialogContent className="sm:max-w-md bg-background grid-rows-[auto_minmax(0,1fr)_auto] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Deposit Funds for Activation</DialogTitle>
          <DialogDescription>
            Scan to pay, then enter the amount and upload a screenshot of your payment.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="-mx-6 px-6">
          {MASTER_DEPOSIT_QR_CODE_URL ? (
            <>
              <div className={cn(
                "relative flex justify-center p-1 rounded-lg mb-4",
                "bg-gradient-to-r from-red-500 via-yellow-500 to-green-500",
                "animate-background-pan bg-[length:400%_400%]"
              )}>
                <Image 
                  src={MASTER_DEPOSIT_QR_CODE_URL}
                  alt="Payment QR Code"
                  width={250}
                  height={250}
                  className="rounded-md"
                />
              </div>
              
              <div className="space-y-2 mb-4">
                  <h4 className="font-semibold text-center text-muted-foreground">Activation Costs</h4>
                  {fundActivationCosts.map((fund) => (
                    <div key={fund.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                        <div className="flex items-center gap-3">
                            <fund.icon className="h-5 w-5 text-primary" />
                            <span className="font-medium text-sm">{fund.name}</span>
                        </div>
                        <span className="font-semibold text-sm">₹{fund.price}</span>
                    </div>
                  ))}
              </div>


              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount Paid</FormLabel>
                        <div className="relative">
                          <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <FormControl>
                            <Input type="number" placeholder="Enter amount deposited" {...field} className="pl-10" />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="paymentProof"
                    render={({ field }) => (
                      <FormItem>
                          <FormLabel>Payment Proof</FormLabel>
                          <FormControl>
                              <div
                                  className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                                  onClick={openFilePicker}
                              >
                                  {preview ? (
                                  <Image src={preview} alt="Payment Proof Preview" width={128} height={128} className="object-contain h-full w-full p-2" />
                                  ) : (
                                  <div className="flex flex-col items-center justify-center pt-5 pb-6 text-muted-foreground">
                                      <Upload className="w-8 h-8 mb-4" />
                                      <p className="mb-2 text-sm">
                                      <span className="font-semibold">Click to upload screenshot</span>
                                      </p>
                                      <p className="text-xs">PNG, JPG or GIF (MAX. 2MB)</p>
                                  </div>
                                  )}
                                  <Input
                                      id="payment-proof-file"
                                      type="file"
                                      ref={fileInputRef}
                                      className="hidden"
                                      accept="image/png, image/jpeg, image/gif"
                                      onChange={handleFileChange}
                                  />
                              </div>
                          </FormControl>
                          <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter className="pt-4 !justify-end">
                    <Button type="submit" variant="success" className="w-full" disabled={isLoading}>
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {isLoading ? "Verifying..." : "Submit for Activation"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </>
          ) : (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/50 p-10 rounded-lg">
                  <Info className="h-10 w-10 mb-4" />
                  <p className="font-semibold">QR Code Not Available</p>
                  <p className="text-sm">The deposit QR code has not been configured by the administrator.</p>
                  <DialogFooter className="pt-6">
                      <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
                  </DialogFooter>
              </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
