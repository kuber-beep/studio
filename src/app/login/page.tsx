"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, initiateEmailSignIn } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Fingerprint, Lock, LogIn, Wallet } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { useEffect } from 'react';

const ADMIN_USER_ID = "88828";
const ADMIN_PASSWORD = "admin@940";
const ADMIN_EMAIL = "admin@kuberpanel.com";

export default function LoginPage() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleLogin = async () => {
    if (userId !== ADMIN_USER_ID) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "The User ID is incorrect.",
      });
      return;
    }

    if (password !== ADMIN_PASSWORD) {
        toast({
            variant: "destructive",
            title: "Login Failed",
            description: "The password is incorrect.",
        });
        return;
    }

    setIsLoading(true);

    if (auth) {
      try {
        await initiateEmailSignIn(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
        // The useUser hook will handle redirection on successful login
        // We don't need to show a success toast here as the page will navigate away
      } catch (error: any) {
        console.error("Login Error:", error);
        toast({
          variant: "destructive",
          title: "Login Error",
          description: "An unexpected error occurred. Please try again.",
        });
      } finally {
        // Only set loading to false if login fails, otherwise we are redirecting
        // This is handled by the useEffect hook watching the user state
      }
    } else {
       toast({
          variant: "destructive",
          title: "Initialization Error",
          description: "Authentication service is not ready. Please refresh.",
        });
       setIsLoading(false);
    }
  };
  
  if (isUserLoading || user) {
    return null; // or a loading spinner
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <div className="absolute top-0 left-0 w-full h-full bg-grid-slate-900/[0.04] bg-[bottom_1px_center] dark:bg-grid-slate-400/[0.05] dark:bg-bottom mask-image:[linear-gradient(to_bottom,transparent,white,transparent)]"></div>
      <div className="flex flex-col items-center justify-center w-full">
        <div className="relative flex flex-col items-center justify-center gap-6 mb-8 z-10">
            <Wallet className="h-20 w-20 text-primary animate-text-glow" />
            <span className="text-5xl font-bold tracking-tighter text-primary animate-text-glow">KUBER PANEL</span>
        </div>
        <Card className="w-full max-w-sm z-10 shadow-2xl">
            <CardHeader>
            <CardTitle className="text-2xl">Admin Login</CardTitle>
            <CardDescription>
                Enter your credentials to access the panel.
            </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
            <div className="grid gap-2">
                <Label htmlFor="user-id">User ID</Label>
                <div className="relative">
                    <Fingerprint className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="user-id"
                        placeholder="Enter your User ID"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        disabled={isLoading}
                        className="pl-10"
                    />
                </div>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isLoading}
                        className="pl-10"
                        onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                    />
                </div>
            </div>
            </CardContent>
            <CardFooter>
            <Button className="w-full" onClick={handleLogin} disabled={isLoading}>
                {isLoading ? "Signing In..." : (
                    <>
                        <LogIn className="mr-2 h-4 w-4" /> Sign In
                    </>
                )}
            </Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
