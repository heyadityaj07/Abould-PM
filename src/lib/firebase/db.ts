import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFirebaseApp } from '@/lib/firebase/client';

let db: Firestore | undefined;

export function getFirebaseDb(): Firestore {
  db ??= getFirestore(getFirebaseApp());
  return db;
}
