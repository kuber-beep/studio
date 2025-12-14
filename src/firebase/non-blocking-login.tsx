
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


/** Initiate email/password sign-in, creating the user if they don't exist. */
export async function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<void> {
  try {
    // Attempt to sign in first.
    await signInWithEmailAndPassword(authInstance, email, password);
    // The onAuthStateChanged listener will handle the successful sign-in.
  } catch (signInError: any) {
    // If sign-in fails, attempt to create the user.
    // This handles both "user not found" and "wrong password" on a fresh project setup.
    try {
      await createUserWithEmailAndPassword(authInstance, email, password);
      // The onAuthStateChanged listener will handle the successful creation and sign-in.
    } catch (signUpError: any) {
      // If sign-up also fails (e.g., email already in use by another account, or weak password),
      // we log the original sign-in error for context and throw the sign-up error.
      console.error("Sign-in failed with:", signInError.code);
      console.error("And subsequent sign-up also failed:", signUpError.code);
      throw signUpError; // Throw the more specific error from the creation attempt.
    }
  }
}
