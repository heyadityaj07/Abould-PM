import 'server-only';

import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

let adminApp: App | undefined;

// Lazy singleton: constructing the credential at module import time would
// throw during `next build`'s page-data collection (which evaluates the
// dashboard layout's module graph) whenever the service-account env vars
// aren't set yet. Deferring construction to first actual use means the
// build only fails if a route that truly needs admin access is invoked.
function getAdminApp(): App {
  if (!adminApp) {
    adminApp =
      getApps()[0] ??
      initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
          clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n')
        })
      });
  }
  return adminApp;
}

let cachedAuth: Auth | undefined;
let cachedDb: Firestore | undefined;

export function getAdminAuth(): Auth {
  cachedAuth ??= getAuth(getAdminApp());
  return cachedAuth;
}

export function getAdminDb(): Firestore {
  cachedDb ??= getFirestore(getAdminApp());
  return cachedDb;
}
