
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Wallet, User as UserIcon, Lock, Send } from "lucide-react";
import { useAuth } from "@/firebase";
import { useRouter } from 'next/navigation';
import { initiateEmailSignIn } from "@/firebase/non-blocking-login";
import { useEffect } from "react";
import { useUser } from "@/firebase";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  userId: z.string().min(1, { message: "User ID is required." }),
  password: z.string().min(1, { message: "Password is required." }),
});

// Admin credentials
const ADMIN_USER_ID = "8287794";
const ADMIN_EMAIL = "admin@kuberpanel.com"; // A dummy email for Firebase auth
const ADMIN_PASSWORD = "kuberadmin";


export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: "",
      password: "",
    },
  });

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);


  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (values.userId === ADMIN_USER_ID && values.password === ADMIN_PASSWORD) {
        // We use a dummy email for Firebase auth, as it requires an email format.
        // The visible login is based on the User ID.
        initiateEmailSignIn(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
    } else {
        toast({
            variant: "destructive",
            title: "Login Failed",
            description: "Invalid User ID or Password.",
        });
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm shadow-2xl">
        <CardHeader className="text-center">
           <div className="flex justify-center items-center gap-2 mb-4">
            <Wallet className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">KUBER PANEL</h1>
          </div>
          <CardTitle className="text-2xl">Admin Login</CardTitle>
          <CardDescription>
            Enter your admin credentials to access the panel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="userId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>User ID</FormLabel>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <FormControl>
                        <Input
                          placeholder="Enter your User ID"
                          {...field}
                          className="pl-10"
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                     <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          {...field}
                          className="pl-10"
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full">
                Sign In
              </Button>
            </form>
          </Form>
           <div className="mt-6 text-center">
            <Button variant="ghost" asChild className="text-muted-foreground rounded-lg animate-button-glow">
              <a href="https://t.me/+Z4JPfmqT6AoyOTE9" target="_blank" rel="noopener noreferrer">
                <Send className="mr-2 h-4 w-4" />
                Contact Administrator
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
