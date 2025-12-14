
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Fingerprint, Lock, LogIn, UserPlus, Wallet } from 'lucide-react';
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
  const [isSignUp, setIsSignUp] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleAuthError = (error: any) => {
    let title = "Authentication Failed";
    let description = "An unexpected error occurred.";

    switch (error.code) {
      case 'auth/user-not-found':
        title = "User Not Found";
        description = "No user found with this email. You might need to sign up first.";
        break;
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        title = "Invalid Credentials";
        description = "The user ID or password you entered is incorrect.";
        break;
      case 'auth/email-already-in-use':
        title = "Email Already in Use";
        description = "An account with this email already exists. Please sign in.";
        break;
      case 'auth/weak-password':
        title = "Weak Password";
        description = "The password must be at least 6 characters long.";
        break;
      case 'auth/too-many-requests':
        title = "Too Many Attempts";
        description = "Access has been temporarily disabled. Try resetting your password or wait a bit.";
        break;
      default:
        description = error.message;
        break;
    }
    toast({ variant: "destructive", title, description });
  };

  const handleSignIn = async () => {
    setIsLoading(true);
    if (!auth) return;

    if (userId !== ADMIN_USER_ID) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: "The User ID is incorrect.",
      });
      setIsLoading(false);
      return;
    }
    if (password !== ADMIN_PASSWORD) {
        toast({
            variant: "destructive",
            title: "Login Failed",
            description: "The password is incorrect.",
        });
        setIsLoading(false);
        return;
    }

    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
      toast({ title: "Login Successful", description: "Redirecting to dashboard..." });
      // onAuthStateChanged will handle redirect
    } catch (error) {
      handleAuthError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async () => {
    setIsLoading(true);
    if (!auth) return;

    if (userId !== ADMIN_USER_ID) {
      toast({
        variant: "destructive",
        title: "Sign Up Failed",
        description: "The User ID for the admin account must be " + ADMIN_USER_ID,
      });
       setIsLoading(false);
      return;
    }

    if (password !== ADMIN_PASSWORD) {
        toast({
            variant: "destructive",
            title: "Sign Up Failed",
            description: "The admin password must be " + ADMIN_PASSWORD,
        });
         setIsLoading(false);
        return;
    }

    try {
      await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
      toast({ title: "Sign Up Successful", description: "Redirecting to dashboard..." });
       // onAuthStateChanged will handle redirect
    } catch (error) {
      handleAuthError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    if (isSignUp) {
      handleSignUp();
    } else {
      handleSignIn();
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
              <CardTitle className="text-2xl">{isSignUp ? "Admin Sign Up" : "Admin Login"}</CardTitle>
              <CardDescription>
                  Enter your credentials to {isSignUp ? "create an account" : "access the panel"}.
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
                          onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
                      />
                  </div>
              </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button className="w-full" onClick={handleSubmit} disabled={isLoading}>
                    {isLoading ? "Processing..." : (
                        isSignUp ? (
                            <>
                                <UserPlus className="mr-2 h-4 w-4" /> Sign Up
                            </>
                        ) : (
                            <>
                                <LogIn className="mr-2 h-4 w-4" /> Sign In
                            </>
                        )
                    )}
                </Button>
                 <p className="text-sm text-muted-foreground">
                  {isSignUp ? "Already have an account?" : "Don't have an account?"}{' '}
                  <button onClick={() => setIsSignUp(!isSignUp)} className="underline font-medium">
                    {isSignUp ? "Sign In" : "Sign Up"}
                  </button>
                </p>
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
