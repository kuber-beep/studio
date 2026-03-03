
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { User as UserIcon, Lock, Wallet, Loader2, LifeBuoy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { SplashScreen } from '@/components/splash-screen';
import { InvitationCodeDialog } from '@/components/invitation-code-dialog';
import { SignupPaymentDialog } from '@/components/signup-payment-dialog';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInvitationDialogOpen, setInvitationDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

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

  const handleInvitationCodeSubmit = (code: string) => {
    if (code === '782910') {
      toast({
        title: 'Access Granted',
        description: 'Redirecting to the sign-up page...',
      });
      setInvitationDialogOpen(false);
      router.push('/signup');
    } else {
      toast({
        variant: 'destructive',
        title: 'Invalid Code',
        description: 'The invitation code you entered is incorrect.',
      });
    }
  };

  const handleOpenPayment = () => {
    setPaymentDialogOpen(true);
  };

  const handleProceedToInvitation = () => {
    setPaymentDialogOpen(false);
    setInvitationDialogOpen(true);
  };

  // Show a splash screen while the auth state is loading or if the user is already logged in
  // to prevent form flash before the main page redirects.
  if (isUserLoading || user) {
    return <SplashScreen />;
  }

  return (
    <>
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
        <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff20_1px,transparent_1px)]"></div>
        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-3 mb-2">
            <Wallet className="h-8 w-8 text-primary" />
            <h1 className={cn("text-3xl sm:text-4xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-primary")}>
              KUBER PANEL
            </h1>
          </div>
          <p className="text-muted-foreground text-sm sm:text-base">Welcome. Please sign in to continue.</p>
        </div>
        <Card className="w-full max-w-sm shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl sm:text-2xl">Admin Access</CardTitle>
            <CardDescription>Enter your credentials to sign in to the panel.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignIn} className="space-y-4">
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
                Sign In
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 pt-4">
              <div className="text-center text-sm text-muted-foreground">
                  Don't have an account?{' '}
                  <Button variant="link" className="p-0 h-auto font-semibold text-primary hover:underline" onClick={handleOpenPayment}>
                      Sign up
                  </Button>
              </div>
              <Separator className="my-2" />
              <Button
                  variant="outline"
                  className="w-full text-foreground hover:text-primary animate-contact-admin-glow"
                  onClick={() => window.open('https://t.me/+Z4JPfmqT6AoyOTE9', '_blank')}
              >
                  <LifeBuoy className="mr-2 h-4 w-4" />
                  Contact Administrator
              </Button>
          </CardFooter>
        </Card>
        <p className="mt-8 text-center text-xs sm:text-sm font-semibold text-golden-glow px-4">
          If you are facing a problem, contact the administrator for assistance.
        </p>
      </div>
      
      <SignupPaymentDialog
        open={isPaymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        onProceed={handleProceedToInvitation}
      />

      <InvitationCodeDialog
        open={isInvitationDialogOpen}
        onOpenChange={setInvitationDialogOpen}
        onSubmit={handleInvitationCodeSubmit}
      />
    </>
  );
}
