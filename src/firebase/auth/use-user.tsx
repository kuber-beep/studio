'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User, IdTokenResult, signOut } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';
import { initiateEmailSignUp, initiateEmailSignIn } from '@/firebase/non-blocking-login';
import { useToast } from '@/hooks/use-toast';

// Admin credentials
const ADMIN_USER_ID = "8287794";
const ADMIN_EMAIL = "admin@kuberpanel.com";
const ADMIN_PASSWORD = "kuberadmin";


export interface UserHookResult {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
  idTokenResult: IdTokenResult | null;
}

export function useUser(): UserHookResult {
  const auth = useAuth();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [idTokenResult, setIdTokenResult] = useState<IdTokenResult | null>(null);
  const [adminSetupAttempted, setAdminSetupAttempted] = useState(false);

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      setError(new Error("Auth service not available."));
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, 
      async (firebaseUser) => {
        setIsLoading(true);
        if (firebaseUser) {
          setUser(firebaseUser);
          try {
            const tokenResult = await firebaseUser.getIdTokenResult();
            setIdTokenResult(tokenResult);
            // If the logged-in user is not the admin, sign them out.
            if (firebaseUser.email !== ADMIN_EMAIL) {
              toast({
                  variant: "destructive",
                  title: "Unauthorized Access",
                  description: "You are not authorized to access this panel. Signing out.",
              });
              await signOut(auth);
              setUser(null); // Clear user state immediately
            }
          } catch (e) {
            setError(e as Error);
          }
        } else {
          setUser(null);
          setIdTokenResult(null);
          // If admin setup hasn't been attempted, try to sign in or create the admin user.
          if (!adminSetupAttempted) {
            setAdminSetupAttempted(true);
            try {
              // Attempt to sign in as admin
              await initiateEmailSignIn(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
            } catch (signInError: any) {
              // If user not found, create the admin user
              if (signInError.code === 'auth/user-not-found' || signInError.code === 'auth/invalid-credential') {
                try {
                  await initiateEmailSignUp(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
                  // After sign up, Firebase automatically signs the user in,
                  // so the onAuthStateChanged listener will handle the new user state.
                } catch (signUpError: any) {
                  setError(signUpError);
                }
              } else {
                setError(signInError);
              }
            }
          }
        }
        setIsLoading(false);
      }, 
      (e) => {
        setError(e);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [auth, adminSetupAttempted, toast]);

  return { user, userError: error, isUserLoading: isLoading, idTokenResult };
}
