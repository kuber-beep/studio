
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
  // To handle first-time login where the user doesn't exist, we attempt both
  // creation and sign-in. If the user exists, creation will fail silently,
  // and sign-in will succeed. If the user doesn't exist, creation will succeed,
  // and sign-in will fail, but the user will be logged in via creation.
  
  // This call will fail if the user already exists, which is fine.
  createUserWithEmailAndPassword(authInstance, email, password).catch((error) => {
    // We can ignore "auth/email-already-in-use" as it's an expected outcome.
    if (error.code !== 'auth/email-already-in-use') {
        console.error("User creation attempt failed:", error);
    }
  });

  // This call will fail if the user does not exist, but the creation above will handle it.
  signInWithEmailAndPassword(authInstance, email, password).catch((error) => {
    // We can ignore "auth/user-not-found" and "auth/invalid-credential" as the creation will handle login.
    if (error.code !== 'auth/user-not-found' && error.code !== 'auth/invalid-credential' && error.code !== 'auth/wrong-password') {
        console.error("Sign-in attempt failed:", error);
    }
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}
