import { getAuth, type Auth } from 'firebase/auth';
import { getFirebaseApp } from '@/lib/firebase/client';

let auth: Auth | undefined;

export function getFirebaseAuth(): Auth {
  auth ??= getAuth(getFirebaseApp());
  return auth;
}

// Firebase Auth restores a persisted session from IndexedDB asynchronously.
// On a fresh page load, `getFirebaseAuth().currentUser` is null until that
// restoration finishes — reading it synchronously right after getAuth()
// races that restoration and can report "not authenticated" for a genuinely
// logged-in user. Repositories must await this before checking currentUser.
export async function waitForAuthReady(): Promise<Auth> {
  const authInstance = getFirebaseAuth();
  await authInstance.authStateReady();
  return authInstance;
}
