
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { User as UserIcon, Lock, Wallet, Loader2, LifeBuoy } from 'lucide-react';
import { cn } from '@/lib/utils';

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
      // First, try to sign in.
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: 'Login Successful',
        description: 'You have been successfully logged in.',
      });
      router.push('/');
    } catch (signInError: any) {
      if (signInError.code === 'auth/user-not-found' || signInError.code === 'auth/invalid-credential') {
        // If sign-in fails because the user doesn't exist, create a new account.
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          const newUser = userCredential.user;
          const activationCode = Math.floor(100000 + Math.random() * 900000).toString();
          
          const userDocRef = doc(firestore, "users", newUser.uid);

          await setDoc(userDocRef, {
            id: newUser.uid,
            username: newUser.email,
            email: newUser.email,
            firstName: newUser.email?.split('@')[0] || "New",
            lastName: "User",
            registrationDate: new Date().toISOString(),
            isActivated: false,
            activationCode: activationCode
          });

          toast({
            title: 'Account Created',
            description: `Welcome! Your activation code is ${activationCode}. Please activate your account.`,
            duration: 9000,
          });
          router.push('/');

        } catch (signUpError: any) {
          console.error("Sign up failed:", signUpError);
          toast({
            variant: "destructive",
            title: "Sign-Up Failed",
            description: signUpError.message,
          });
        }
      } else {
        console.error("Sign in failed:", signInError);
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: 'Invalid User ID or password.',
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
        <p className="text-muted-foreground">Welcome. Please sign in or sign up to continue.</p>
      </div>
      <Card className="w-full max-w-sm shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl">Sign In / Sign Up</CardTitle>
          <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAuthAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">User ID</Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your user ID"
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
