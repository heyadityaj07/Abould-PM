import { getFunctions, type Functions } from 'firebase/functions';
import { getFirebaseApp } from '@/lib/firebase/client';

let functionsInstance: Functions | undefined;

export function getFirebaseFunctions(): Functions {
  functionsInstance ??= getFunctions(getFirebaseApp());
  return functionsInstance;
}
