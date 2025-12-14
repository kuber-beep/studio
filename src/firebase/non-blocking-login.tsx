
'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth) {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  return signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string) {
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  return createUserWithEmailAndPassword(authInstance, email, password);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string) {
  // To handle first-time login where the user doesn't exist, we must first create
  // the user. We will attempt to create the user, and if it fails because the user
  // already exists, we know we can proceed with sign-in.
  createUserWithEmailAndPassword(authInstance, email, password)
    .catch((error) => {
      // If the user already exists, this is expected. We can then sign them in.
      if (error.code === 'auth/email-already-in-use') {
        signInWithEmailAndPassword(authInstance, email, password).catch((signInError) => {
           // We can ignore wrong-password errors during login attempts.
           if (signInError.code !== 'auth/wrong-password' && signInError.code !== 'auth/invalid-credential') {
             console.error("Sign-in attempt failed:", signInError);
           }
        });
      } else {
        // For other creation errors, log them.
        console.error("User creation attempt failed:", error);
      }
    });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener
  // from either the successful creation or a subsequent sign-in.
}
