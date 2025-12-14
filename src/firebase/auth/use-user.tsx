
'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User, IdTokenResult } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';


export interface UserHookResult {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
  idTokenResult: IdTokenResult | null;
}

const ADMIN_EMAIL = "admin@kuberpanel.com";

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
            // Enforce that only the admin user can stay logged in
            if (firebaseUser.email === ADMIN_EMAIL) {
                setUser(firebaseUser);
                try {
                const tokenResult = await firebaseUser.getIdTokenResult();
                setIdTokenResult(tokenResult);
                } catch (e) {
                setError(e as Error);
                }
            } else {
                // If another user is somehow signed in, sign them out.
                auth.signOut();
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
