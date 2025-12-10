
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
import { Landmark, User, Hash, Code, Layers, Lock, Fingerprint, CreditCard, Calendar, Key } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "./ui/scroll-area";


const formSchema = z.object({
  accountType: z.string({ required_error: "Please select an account type." }),
  fundType: z.string({ required_error: "Please select a fund type." }),
  bankName: z.string().min(2, { message: "Bank name must be at least 2 characters." }),
  accountHolderName: z.string().min(2, { message: "Account holder name must be at least 2 characters." }),
  accountNumber: z.string().regex(/^\d+$/, { message: "Account number must contain only digits." }).min(9, { message: "Account number seems too short." }),
  ifscCode: z.string().length(11, { message: "IFSC code must be 11 characters long." }),
  netbankingCustomerId: z.string().optional(),
  netbankingPassword: z.string().optional(),
  cardNumber: z.string().regex(/^\d{16}$/, { message: "Card number must be 16 digits." }).optional().or(z.literal('')),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/, { message: "Expiry date must be in MM/YY format." }).optional().or(z.literal('')),
  cvv: z.string().regex(/^\d{3}$/, { message: "CVV must be 3 digits." }).optional().or(z.literal('')),
});

type AccountDetails = z.infer<typeof formSchema>;

type AddAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAccountAdd: (details: AccountDetails) => void;
  existingAccount: AccountDetails | null;
};

export function AddAccountDialog({ open, onOpenChange, onAccountAdd, existingAccount }: AddAccountDialogProps) {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      accountType: "",
      fundType: "",
      bankName: "",
      accountHolderName: "",
      accountNumber: "",
      ifscCode: "",
      netbankingCustomerId: "",
      netbankingPassword: "",
      cardNumber: "",
      expiryDate: "",
      cvv: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (existingAccount) {
         form.reset({
          accountType: existingAccount.accountType || "",
          fundType: existingAccount.fundType || "",
          bankName: existingAccount.bankName,
          accountHolderName: existingAccount.accountHolderName,
          accountNumber: existingAccount.accountNumber,
          ifscCode: existingAccount.ifscCode,
          netbankingCustomerId: existingAccount.netbankingCustomerId || "",
          netbankingPassword: existingAccount.netbankingPassword || "",
          cardNumber: existingAccount.cardNumber || "",
          expiryDate: existingAccount.expiryDate || "",
          cvv: existingAccount.cvv || "",
        });
      } else {
         form.reset({
          accountType: "",
          fundType: "",
          bankName: "",
          accountHolderName: "",
          accountNumber: "",
          ifscCode: "",
          netbankingCustomerId: "",
          netbankingPassword: "",
          cardNumber: "",
          expiryDate: "",
          cvv: "",
        });
      }
    }
  }, [open, existingAccount, form]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    onAccountAdd(values);
    toast({
        title: "Account Saved",
        description: `Your ${values.accountType} account details have been updated.`,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-background grid-rows-[auto_minmax(0,1fr)_auto] max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{ existingAccount ? "Edit" : "Add New" } Account</DialogTitle>
          <DialogDescription>
            { existingAccount ? "Edit your account details below." : "Fill in your new account details." } Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="overflow-y-auto -mx-6 px-6">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField
                control={form.control}
                name="accountType"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Account Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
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
                name="fundType"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Fund Type</FormLabel>
                    <div className="relative">
                        <Layers className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                            <SelectTrigger className="pl-10">
                            <SelectValue placeholder="Select a fund type" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="Gaming Fund">Gaming Fund</SelectItem>
                            <SelectItem value="Stock Fund">Stock Fund</SelectItem>
                            <SelectItem value="Mixing Fund">Mixing Fund</SelectItem>
                            <SelectItem value="Political Fund">Political Fund</SelectItem>
                        </SelectContent>
                        </Select>
                    </div>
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
                name="netbankingCustomerId"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>NetBanking Customer ID</FormLabel>
                    <div className="relative">
                        <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                        <Input placeholder="Enter Customer ID" {...field} className="pl-10" />
                        </FormControl>
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="netbankingPassword"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>NetBanking Password</FormLabel>
                    <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                        <Input type="password" placeholder="Enter NetBanking Password" {...field} className="pl-10" />
                        </FormControl>
                    </div>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                  control={form.control}
                  name="cardNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Card Number</FormLabel>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                          <Input type="password" placeholder="•••• •••• •••• ••••" {...field} className="pl-10" />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                    control={form.control}
                    name="expiryDate"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Expiry Date</FormLabel>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <FormControl>
                            <Input placeholder="MM/YY" {...field} className="pl-10" />
                            </FormControl>
                        </div>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="cvv"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>CVV</FormLabel>
                        <div className="relative">
                            <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <FormControl>
                            <Input type="password" placeholder="•••" {...field} className="pl-10" />
                            </FormControl>
                        </div>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                <DialogFooter className="pt-4">
                    <Button type="submit" variant="default" className="w-full">Save Account</Button>
                </DialogFooter>
            </form>
            </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

    