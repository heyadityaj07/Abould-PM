import { initializeFirestore, type Firestore } from 'firebase/firestore';
import { getFirebaseApp } from '@/lib/firebase/client';

let db: Firestore | undefined;

// ignoreUndefinedProperties: optional form fields (projectId, dueDate, etc.)
// are set to `undefined` rather than omitted, and Firestore's default
// behavior is to throw on any undefined field value in a write. This
// setting makes it silently skip those fields instead, which is what every
// repository's optional-field handling already assumes.
export function getFirebaseDb(): Firestore {
  db ??= initializeFirestore(getFirebaseApp(), { ignoreUndefinedProperties: true });
  return db;
}
