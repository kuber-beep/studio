
'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User, IdTokenResult } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';

export interface UserHookResult {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
  idTokenResult: IdTokenResult | null;
}

export function useUser(): UserHookResult {
  const auth = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [idTokenResult, setIdTokenResult] = useState<IdTokenResult | null>(null);
  
  useEffect(() => {
    // This hook should only run on the client, where window is defined.
    if (typeof window === 'undefined') {
      return;
    }
    
    const unsubscribe = onAuthStateChanged(auth, 
      async (firebaseUser) => {
        if (firebaseUser) {
          try {
            const tokenResult = await firebaseUser.getIdTokenResult();
            setUser(firebaseUser); // Set user first
            setIdTokenResult(tokenResult);
          } catch (e) {
            setError(e as Error);
            setUser(null);
            setIdTokenResult(null);
          }
        } else {
          setUser(null);
          setIdTokenResult(null);
        }
        setIsLoading(false); // Set loading to false after all state is updated
      }, 
      (e) => {
        setError(e);
        setUser(null);
        setIdTokenResult(null);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [auth]);

  return { user, userError: error, isUserLoading: isLoading, idTokenResult };
}
