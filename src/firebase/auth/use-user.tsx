
'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User, IdTokenResult, signOut } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';
import { initiateEmailSignUp, initiateEmailSignIn } from '@/firebase/non-blocking-login';
import { useToast } from '@/hooks/use-toast';

// Admin credentials
const ADMIN_EMAIL = "admin@kuberpanel.com";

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
          // User is signed in.
          if (firebaseUser.email === ADMIN_EMAIL) {
            // Logged in user is the admin, proceed.
            setUser(firebaseUser);
            try {
              const tokenResult = await firebaseUser.getIdTokenResult();
              setIdTokenResult(tokenResult);
            } catch (e) {
              setError(e as Error);
            }
          } else {
            // Logged in user is NOT the admin. Sign them out.
            toast({
                variant: "destructive",
                title: "Unauthorized Access",
                description: "You are not authorized to access this panel. Signing out.",
            });
            await signOut(auth);
            setUser(null);
            setIdTokenResult(null);
          }
        } else {
          // No user is signed in.
          setUser(null);
          setIdTokenResult(null);
        }
        setIsLoading(false);
      }, 
      (e) => {
        setError(e);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [auth, toast]);

  return { user, userError: error, isUserLoading: isLoading, idTokenResult };
}
