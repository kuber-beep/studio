
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, type UserCredential } from 'firebase/auth';
import { doc, setDoc } from "firebase/firestore"; 
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { User as UserIcon, Lock, Wallet, Loader2, LifeBuoy, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { SplashScreen } from '@/components/splash-screen';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // If the user is already logged in, redirect them to the dashboard.
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: 'Login Successful',
        description: 'You have been successfully logged in.',
      });
      // Force a full-page reload to ensure auth state is properly propagated
      window.location.href = '/';
    } catch (error: any) {
      console.error("Sign in failed:", error);
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Invalid User ID or password. Please check your credentials and try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const userCredential: UserCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create a user document in Firestore
      await setDoc(doc(firestore, "users", user.uid), {
          id: user.uid,
          username: email,
          email: email,
          firstName: '',
          lastName: '',
          registrationDate: new Date().toISOString(),
          isActivated: false,
          activationCode: ''
      });

      toast({
        title: 'Account Created',
        description: 'Your account has been created successfully. Please sign in.',
      });
      setIsSignUp(false); // Switch back to sign-in view
      setEmail('');
      setPassword('');

    } catch (error: any) {
      console.error("Account creation failed:", error);
      toast({
        variant: 'destructive',
        title: 'Account Creation Failed',
        description: error.message || 'An error occurred during sign up.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Show a splash screen while the auth state is loading to prevent form flash
  if (isUserLoading) {
    return <SplashScreen />;
  }

  // If user is logged in, useEffect will redirect. In the meantime, we can show a splash screen.
  // This also handles the case where the user is already logged in when they navigate to this page.
  if (user) {
    return <SplashScreen />;
  }


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
      <div className="text-center mb-8">
        <div className="flex justify-center items-center gap-3 mb-2">
          <Wallet className="h-8 w-8 text-primary" />
          <h1 className={cn("text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary")}>
            KUBER PANEL
          </h1>
        </div>
        <p className="text-muted-foreground">{isSignUp ? "Create a new account to get started." : "Welcome. Please sign in to continue."}</p>
      </div>
      <Card className="w-full max-w-sm shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl">{isSignUp ? "Create Account" : "Admin Access"}</CardTitle>
          <CardDescription>{isSignUp ? "Enter your details to create a new account." : "Enter your credentials to sign in to the panel."}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={isSignUp ? handleCreateAccount : handleSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">User ID (Email)</Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isSignUp ? "Create Account" : "Sign In"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pt-4">
            <div className="relative w-full">
              <Separator />
              <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-card px-2 text-xs text-muted-foreground">OR</span>
            </div>
             <Button
                variant="outline"
                className="w-full"
                onClick={() => setIsSignUp(!isSignUp)}
            >
                <UserPlus className="mr-2 h-4 w-4" />
                {isSignUp ? "Already have an account? Sign In" : "Create a new account"}
            </Button>
             <Button
                variant="ghost"
                className="w-full text-muted-foreground hover:text-primary"
                onClick={() => window.open('https://t.me/+Z4JPfmqT6AoyOTE9', '_blank')}
            >
                <LifeBuoy className="mr-2 h-4 w-4" />
                Contact Administrator
            </Button>
        </CardFooter>
      </Card>
      <p className="mt-8 text-center text-sm font-semibold text-golden-glow">
        If you are facing a problem, contact the administrator for assistance.
      </p>
    </div>
  );
}
