
'use client';
import {
  Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';

/**
 * Initiates email sign-in or creates an account if it doesn't exist.
 * This function will first try to sign in. If it fails because the user
 * is not found, it will create a new user account with the provided credentials.
 */
export async function initiateEmailSignIn(auth: Auth, email: string, password: string) {
  try {
    // First, try to sign in.
    await signInWithEmailAndPassword(auth, email, password);
  } catch (signInError: any) {
    // If sign-in fails because the user doesn't exist or wrong password for existing, create the account.
    if (signInError.code === 'auth/user-not-found' || signInError.code === 'auth/invalid-credential') {
      try {
        await createUserWithEmailAndPassword(auth, email, password);
      } catch (signUpError: any) {
        // If creating the user fails (e.g., email already exists but with a different credential type),
        // we throw the sign-up error as it's more relevant.
        console.error('Sign-up failed after sign-in attempt failed:', signUpError);
        throw new Error('Could not create account. It may already exist with a different login method.');
      }
    } else {
      // For any other sign-in error, throw it.
      console.error('Sign-in failed:', signInError);
      throw new Error('Sign-in failed. Please check your credentials.');
    }
  }
}

export async function resetPassword(auth: Auth, email: string) {
    return sendPasswordResetEmail(auth, email);
}
