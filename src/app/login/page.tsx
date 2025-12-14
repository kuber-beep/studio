"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Fingerprint, Lock, LogIn, Wallet } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { useEffect } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

const ADMIN_USER_ID = "88828";
const ADMIN_PASSWORD = "admin@940";
const ADMIN_EMAIL = "admin@kuberpanel.com";

export default function LoginPage() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResetDialogOpen, setResetDialogOpen] = useState(false);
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

    if (!auth) {
       toast({
          variant: "destructive",
          title: "Initialization Error",
          description: "Authentication service is not ready. Please refresh.",
        });
       setIsLoading(false);
       return;
    }

    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
      // onAuthStateChanged in useUser hook will handle the redirect
    } catch (signInError: any) {
      if (signInError.code === 'auth/user-not-found' || signInError.code === 'auth/invalid-credential') {
        // If user doesn't exist, this is likely the first login. Create the account.
        try {
          await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
          // onAuthStateChanged will handle the redirect after creation
        } catch (signUpError: any) {
          // This can happen if the user exists but the password was wrong in the initial sign-in attempt.
          // Or if there's another issue with creation.
          toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: 'Please check your credentials and try again. If this is your first time, an account will be created.',
          });
        }
      } else if (signInError.code === 'auth/too-many-requests') {
          toast({
            variant: 'destructive',
            title: 'Too Many Attempts',
            description: 'Access to this account has been temporarily disabled due to many failed login attempts. You can immediately restore it by resetting your password or you can try again later.',
          });
      } else {
        // Handle other sign-in errors
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: signInError.message || 'An unexpected error occurred.',
        });
      }
    } finally {
        setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!auth) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Authentication service not initialized.",
      });
      return;
    }
    try {
      await sendPasswordResetEmail(auth, ADMIN_EMAIL);
      toast({
        title: "Password Reset Email Sent",
        description: `An email has been sent to ${ADMIN_EMAIL} with instructions to reset your password.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error Sending Reset Email",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
        setResetDialogOpen(false);
    }
  };
  
  // While loading auth state or if user is logged in, don't render the login form
  if (isUserLoading || user) {
    return null;
  }

  return (
    <>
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
                  <div className="flex items-center">
                    <Label htmlFor="password">Password</Label>
                    <button onClick={() => setResetDialogOpen(true)} className="ml-auto inline-block text-sm underline">
                        Forgot Password?
                    </button>
                  </div>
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
      <AlertDialog open={isResetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset Password?</AlertDialogTitle>
            <AlertDialogDescription>
              This will send a password reset link to the registered admin email address ({ADMIN_EMAIL}). Are you sure you want to proceed?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handlePasswordReset}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
