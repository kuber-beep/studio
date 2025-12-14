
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
    // If sign-in fails because the user is not found, create the user.
    if (signInError.code === 'auth/user-not-found' || signInError.code === 'auth/invalid-credential') {
      try {
        await createUserWithEmailAndPassword(authInstance, email, password);
        // The onAuthStateChanged listener will handle the successful creation.
      } catch (signUpError: any) {
        // If creating the user fails (e.g., weak password), we throw the error.
        console.error("Sign-up after failed sign-in failed:", signUpError);
        throw signUpError;
      }
    } else {
      // For other sign-in errors (like wrong password), re-throw the error.
      console.error("Sign-in failed:", signInError);
      throw signInError;
    }
  }
}
