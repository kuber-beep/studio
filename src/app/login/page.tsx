
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { User as UserIcon, Lock, Wallet, Loader2, LifeBuoy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { doc, setDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();

  if (user && !user.isAnonymous) {
    router.push('/');
    return null;
  }

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // First, try to sign in
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: 'Login Successful',
        description: 'You will be redirected to the dashboard.',
      });
      router.push('/');
      
    } catch (error: any) {
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        // If user doesn't exist or credentials are for a new user, create a new account
        try {
          const newUserCredential = await createUserWithEmailAndPassword(auth, email, password);
          const newUser = newUserCredential.user;

          // Create a corresponding user document in Firestore
          const userDocRef = doc(firestore, "users", newUser.uid);
          
          await setDoc(userDocRef, {
            id: newUser.uid,
            email: newUser.email,
            username: newUser.email, // Default username to email
            firstName: '',
            lastName: '',
            registrationDate: new Date().toISOString(),
            isActivated: false,
            activationCode: Math.random().toString(36).substring(2, 8).toUpperCase(), // Random 6-char code
          });

          toast({
            title: 'Account Created',
            description: 'Your new account has been successfully created.',
          });
          router.push('/');

        } catch (signUpError: any) {
            console.error('Sign-up Error:', signUpError);
            toast({
              variant: 'destructive',
              title: 'Registration Failed',
              description: signUpError.message || 'Could not create your account.',
            });
        }
      } else {
        // Handle other login errors
        console.error('Login Error:', error);
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: error.message || 'An unexpected error occurred.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
      <div className="text-center mb-8">
        <div className="flex justify-center items-center gap-3 mb-2">
          <Wallet className="h-8 w-8 text-primary" />
          <h1 className={cn("text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary")}>
            KUBER PANEL
          </h1>
        </div>
        <p className="text-muted-foreground">Welcome. Please sign in or create an account to continue.</p>
      </div>
      <Card className="w-full max-w-sm shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl">Sign In / Sign Up</CardTitle>
          <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAuthAction} className="space-y-4">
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
              {isLoading ? 'Processing...' : 'Sign In / Sign Up'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pt-4">
            <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                    Or
                    </span>
                </div>
            </div>
            <Button
                variant="special1"
                className="w-full animate-button-glow"
                onClick={() => window.open('https://t.me/+Z4JPfmqT6AoyOTE9', '_blank')}
            >
                <LifeBuoy className="mr-2 h-4 w-4" />
                Contact Administrator
            </Button>
        </CardFooter>
      </Card>
      <p className="mt-8 text-center text-sm font-semibold text-golden-glow">
        If you are facing a problem while logging in, contact the administrator.
      </p>
    </div>
  );
}
