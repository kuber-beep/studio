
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
import { Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  qrCodeFile: z.instanceof(File).optional(),
});

type QrUploadDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onQrCodeUpload: (url: string | null) => void;
  existingQrCodeUrl: string | null;
};

export function QrUploadDialog({ open, onOpenChange, onQrCodeUpload, existingQrCodeUrl }: QrUploadDialogProps) {
  const [fileName, setFileName] = useState("");
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      qrCodeFile: undefined,
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({ qrCodeFile: undefined });
      setFileName(existingQrCodeUrl ? "Existing QR Code" : "");
    }
  }, [open, existingQrCodeUrl, form]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const { qrCodeFile } = values;

    if (qrCodeFile) {
      if (qrCodeFile.size > 2 * 1024 * 1024) { // 2MB limit
        form.setError("qrCodeFile", { message: "File must be less than 2MB." });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const qrCodeUrl = reader.result as string;
        onQrCodeUpload(qrCodeUrl);
        toast({
          title: "QR Code Saved",
          description: "Your QR code has been updated.",
        });
        onOpenChange(false);
      };
      reader.onerror = () => {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to read the QR code file.",
        });
      };
      reader.readAsDataURL(qrCodeFile);
    } else {
      // If no new file is selected, no change is made.
      onOpenChange(false);
    }
  };

  const { ref, ...restField } = form.register("qrCodeFile");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-background">
        <DialogHeader>
          <DialogTitle>Upload QR Code</DialogTitle>
          <DialogDescription>
            Select a QR code image from your device. Click save when you're done.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="qrCodeFile"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>QR Code Image</FormLabel>
                  <div className="relative">
                    <Upload className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <FormControl>
                      <Input
                        type="file"
                        className="pl-10 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                        accept="image/png, image/jpeg, image/gif"
                        {...restField}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            field.onChange(file);
                            setFileName(file.name);
                          }
                        }}
                      />
                    </FormControl>
                  </div>
                  {fileName && <p className="text-sm text-muted-foreground mt-2">File: {fileName}</p>}
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" variant="default">Save QR Code</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
