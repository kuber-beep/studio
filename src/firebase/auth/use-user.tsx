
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
  // Initialize state with the currently signed-in user, if available.
  // This helps prevent race conditions on initial load.
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [error, setError] = useState<Error | null>(null);
  // isLoading is true until the first onAuthStateChanged event is received.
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
        // State is now definitive, set loading to false.
        setIsLoading(false);
      }, 
      (e) => {
        setError(e);
        setUser(null);
        setIdTokenResult(null);
        setIsLoading(false);
      }
    );

    // Unsubscribe from the listener when the component unmounts.
    return () => unsubscribe();
  }, [auth]);

  return { user, userError: error, isUserLoading: isLoading, idTokenResult };
}
