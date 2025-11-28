"use client";

import { useState, useEffect } from "react";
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
import { Landmark, User, Hash, Code, Upload } from "lucide-react";
import type { AccountDetails } from "./dashboard";
import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


const formSchema = z.object({
  accountType: z.string({ required_error: "Please select an account type." }),
  bankName: z.string().min(2, { message: "Bank name must be at least 2 characters." }),
  accountHolderName: z.string().min(2, { message: "Account holder name must be at least 2 characters." }),
  accountNumber: z.string().regex(/^\d+$/, { message: "Account number must contain only digits." }).min(9, { message: "Account number seems too short." }),
  ifscCode: z.string().length(11, { message: "IFSC code must be 11 characters long." }),
  qrCode: z.any().optional(),
});

type AddAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountType: "Savings" | "Current" | "Corporate" | "";
  onAccountAdd: (details: AccountDetails, qrCodeUrl: string | null) => void;
};

export function AddAccountDialog({ open, onOpenChange, accountType, onAccountAdd }: AddAccountDialogProps) {
  const [qrPreview, setQrPreview] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      accountType: accountType,
      bankName: "",
      accountHolderName: "",
      accountNumber: "",
      ifscCode: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        accountType: accountType,
        bankName: "",
        accountHolderName: "",
        accountNumber: "",
        ifscCode: "",
        qrCode: undefined,
      });
      setQrPreview(null);
    }
  }, [open, accountType, form]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    onAccountAdd(values, qrPreview);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-background">
        <DialogHeader>
          <DialogTitle>Add New {accountType} Account</DialogTitle>
          <DialogDescription>
            Fill in your account details below. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="accountType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an account type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Savings">Savings Account</SelectItem>
                      <SelectItem value="Current">Current Account</SelectItem>
                      <SelectItem value="Corporate">Corporate Account</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bankName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank Name</FormLabel>
                  <div className="relative">
                    <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input placeholder="e.g., State Bank of India" {...field} className="pl-10" />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="accountHolderName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Holder Name</FormLabel>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input placeholder="e.g., John Doe" {...field} className="pl-10" />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="accountNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Number</FormLabel>
                   <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input type="text" placeholder="e.g., 12345678901" {...field} className="pl-10" />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="ifscCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>IFSC Code</FormLabel>
                  <div className="relative">
                    <Code className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input placeholder="e.g., SBIN0001234" {...field} className="pl-10" />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="qrCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Upload QR Code</FormLabel>
                  <FormControl>
                     <div className="relative">
                        <Upload className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                            type="file" 
                            accept="image/*"
                            className="pl-10 file:text-primary file:font-medium"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    field.onChange(file);
                                    setQrPreview(URL.createObjectURL(file));
                                }
                            }} 
                        />
                     </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {qrPreview && (
                <div className="flex justify-center">
                    <Image src={qrPreview} alt="QR Code Preview" width={100} height={100} className="rounded-md border p-1" />
                </div>
            )}
            <DialogFooter>
              <Button type="submit" variant="default">Save Account</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
