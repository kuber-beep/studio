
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
import { Wallet, Mail, Lock } from "lucide-react";
import { useAuth, useFirestore } from "@/firebase";
import { useRouter } from 'next/navigation';
import { initiateEmailSignUp, initiateEmailSignIn } from "@/firebase/non-blocking-login";
import { useEffect } from "react";
import { useUser } from "@/firebase";
import { setDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { doc, serverTimestamp } from "firebase/firestore";
import { EmailAuthProvider, linkWithCredential } from "firebase/auth";


const formSchema = z.object({
  firstName: z.string().min(2, { message: "First name must be at least 2 characters." }),
  lastName: z.string().min(2, { message: "Last name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
});

export default function SignUpPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    // Redirect if user is logged in and not anonymous
    if (!isUserLoading && user && !user.isAnonymous) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!auth) return;

    if (user && user.isAnonymous) {
        // Link anonymous account with email/password
        const credential = EmailAuthProvider.credential(values.email, values.password);
        try {
            const userCredential = await linkWithCredential(user, credential);
            const newUser = userCredential.user;
            const userProfile = {
                id: newUser.uid,
                username: values.email.split('@')[0],
                email: values.email,
                firstName: values.firstName,
                lastName: values.lastName,
                registrationDate: serverTimestamp(),
                isAnonymous: false,
            };
            const userDocRef = doc(firestore, "users", newUser.uid);
            setDocumentNonBlocking(userDocRef, userProfile, { merge: true });
        } catch (error) {
            console.error("Error linking account:", error);
            // Handle specific errors like 'auth/email-already-in-use'
        }
    } else {
        // Standard sign up
        try {
            await initiateEmailSignUp(auth, values.email, values.password);
            
            // This is a bit of a race, but we'll get the user on the next render
            const unsubscribe = auth.onAuthStateChanged(newUser => {
                if (newUser && !newUser.isAnonymous) {
                    const userProfile = {
                        id: newUser.uid,
                        username: values.email.split('@')[0],
                        email: values.email,
                        firstName: values.firstName,
                        lastName: values.lastName,
                        registrationDate: serverTimestamp(),
                    };
                    const userDocRef = doc(firestore, "users", newUser.uid);
                    setDocumentNonBlocking(userDocRef, userProfile, { merge: true });
                    unsubscribe();
                }
            });

        } catch (error) {
            console.error("Sign up failed", error);
        }
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm shadow-2xl">
        <CardHeader className="text-center">
           <div className="flex justify-center items-center gap-2 mb-4">
            <Wallet className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Indepay Hub</h1>
          </div>
          <CardTitle className="text-2xl">{user?.isAnonymous ? 'Upgrade your Account' : 'Create an Account'}</CardTitle>
          <CardDescription>
            {user?.isAnonymous ? 'Add your details to create a permanent account.' : 'Enter your details below to get started.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
               <div className="grid grid-cols-2 gap-4">
                 <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
               </div>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <FormControl>
                            <Input
                            type="email"
                            placeholder="name@example.com"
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
                {user?.isAnonymous ? 'Upgrade Account' : 'Create Account'}
              </Button>
            </form>
          </Form>
           <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Button variant="link" className="p-0 h-auto" onClick={() => router.push('/login')}>
              Sign in
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
