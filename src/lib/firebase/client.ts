import { getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';

let app: FirebaseApp | undefined;

// Lazy singleton: the Firebase client SDK validates config (e.g. the API
// key) as soon as a service (Auth, Firestore, ...) is constructed from the
// app. Initializing eagerly at import time would throw during `next build`'s
// page-data collection whenever the NEXT_PUBLIC_FIREBASE_* env vars aren't
// set yet. Deferring to first actual use avoids that.
export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    const firebaseConfig: FirebaseOptions = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
    };
    app = getApps()[0] ?? initializeApp(firebaseConfig);
  }
  return app;
}
