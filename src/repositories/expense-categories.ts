import { collection, getDocs } from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase/db';
import { waitForAuthReady } from '@/lib/firebase/auth';

const COLLECTION = 'expenseCategories';

export interface ExpenseCategoryOption {
  id: string;
  name: string;
}

// Configurable via Settings (not built yet) rather than hardcoded, per
// docs/engineering/02-firestore-data-model.md. Simple config read, not a
// trusted-write operation, so this stays a direct client-side Firestore
// read like Clients/Projects rather than going through a Cloud Function.
export async function getExpenseCategoryOptions(): Promise<ExpenseCategoryOption[]> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return snapshot.docs
    .map((doc) => ({ id: doc.id, name: doc.data().name, isActive: doc.data().isActive }))
    .filter((category) => category.isActive !== false)
    .map(({ id, name }) => ({ id, name }))
    .toSorted((a, b) => a.name.localeCompare(b.name));
}
