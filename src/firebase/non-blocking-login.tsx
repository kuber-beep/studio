
'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth) {
  return signInAnonymously(authInstance);
}


/** Initiate email/password sign-in. This function will be simplified. */
export async function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<void> {
  // The logic will now be handled in the component to be more robust.
  // This function will just attempt to sign in.
  await signInWithEmailAndPassword(authInstance, email, password);
}
