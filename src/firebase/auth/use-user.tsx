
'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User, IdTokenResult } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';
import { useRouter } from 'next/navigation';

export interface UserHookResult {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
  idTokenResult: IdTokenResult | null;
}

export function useUser(): UserHookResult {
  const auth = useAuth();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [idTokenResult, setIdTokenResult] = useState<IdTokenResult | null>(null);
  
  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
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
          } catch (e) {
            setError(e as Error);
          }
        } else {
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
  }, [auth, router]);

  return { user, userError: error, isUserLoading: isLoading, idTokenResult };
}
