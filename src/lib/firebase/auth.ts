import { getAuth, type Auth } from 'firebase/auth';
import { getFirebaseApp } from '@/lib/firebase/client';

let auth: Auth | undefined;

export function getFirebaseAuth(): Auth {
  auth ??= getAuth(getFirebaseApp());
  return auth;
}
