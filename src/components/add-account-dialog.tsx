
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";


const formSchema = z.object({
  accountType: z.string({ required_error: "Please select an account type." }),
  bankName: z.string().min(2, { message: "Bank name must be at least 2 characters." }),
  accountHolderName: z.string().min(2, { message: "Account holder name must be at least 2 characters." }),
  accountNumber: z.string().regex(/^\d+$/, { message: "Account number must contain only digits." }).min(9, { message: "Account number seems too short." }),
  ifscCode: z.string().length(11, { message: "IFSC code must be 11 characters long." }),
  qrCodeFile: z.instanceof(File).optional(),
});

type AddAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountType: "Savings" | "Current" | "Corporate" | "";
  onAccountAdd: (details: AccountDetails) => void;
};

export function AddAccountDialog({ open, onOpenChange, accountType, onAccountAdd }: AddAccountDialogProps) {
  const [fileName, setFileName] = useState("");
  const { toast } = useToast();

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
        qrCodeFile: undefined,
      });
      setFileName("");
    }
  }, [open, accountType, form]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    const { qrCodeFile, ...rest } = values;
    
    if (qrCodeFile) {
        if (qrCodeFile.size > 2 * 1024 * 1024) { // 2MB limit
            form.setError("qrCodeFile", { message: "File size must be less than 2MB."});
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            const qrCodeUrl = e.target?.result as string;
            onAccountAdd({ ...rest, qrCodeUrl });
            toast({
                title: "Account Added",
                description: `Your ${values.accountType} account has been saved.`,
            });
            onOpenChange(false);
        };
        reader.onerror = () => {
            toast({
                variant: "destructive",
                title: "File Read Error",
                description: "Could not read the selected file.",
            });
        }
        reader.readAsDataURL(qrCodeFile);
    } else {
        onAccountAdd(rest);
        toast({
            title: "Account Added",
            description: `Your ${values.accountType} account has been saved.`,
        });
        onOpenChange(false);
    }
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
                name="qrCodeFile"
                render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                    <FormLabel>Upload QR Code</FormLabel>
                    <div className="relative">
                        <Upload className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                        <Input
                            type="file"
                            className="pl-10 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                            accept="image/png, image/jpeg, image/gif"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                onChange(file);
                                setFileName(file?.name || "No file chosen");
                            }}
                            {...rest}
                        />
                        </FormControl>
                    </div>
                    {fileName && <p className="text-sm text-muted-foreground mt-2">File: {fileName}</p>}
                    <FormMessage />
                    </FormItem>
                )}
            />
            <DialogFooter>
              <Button type="submit" variant="default">Save Account</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

    