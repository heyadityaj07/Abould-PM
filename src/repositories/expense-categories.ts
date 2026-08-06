import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase/db';
import { waitForAuthReady } from '@/lib/firebase/auth';
import type {
  ExpenseCategory,
  ExpenseCategoryFormValues
} from '@/features/settings/schemas/expense-category';

const COLLECTION = 'expenseCategories';

export interface ExpenseCategoryOption {
  id: string;
  name: string;
}

function toIso(value: unknown): string {
  return value instanceof Timestamp ? value.toDate().toISOString() : new Date().toISOString();
}

function fromSnapshot(snapshot: QueryDocumentSnapshot<DocumentData>): ExpenseCategory {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    name: data.name,
    description: data.description,
    requiresRecipient: Boolean(data.requiresRecipient),
    isActive: data.isActive !== false,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
    createdBy: data.createdBy,
    updatedBy: data.updatedBy
  };
}

async function requireUid(): Promise<string> {
  const auth = await waitForAuthReady();
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  return uid;
}

// Configurable via Settings rather than hardcoded, per
// docs/engineering/02-firestore-data-model.md. Simple config collection,
// not a trusted-write operation, so this stays a direct client-side
// Firestore read/write like Clients/Projects rather than going through a
// Cloud Function.
export async function getExpenseCategoryOptions(): Promise<ExpenseCategoryOption[]> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return snapshot.docs
    .map(fromSnapshot)
    .filter((category) => category.isActive)
    .map(({ id, name }) => ({ id, name }))
    .toSorted((a, b) => a.name.localeCompare(b.name));
}

export async function getExpenseCategories(): Promise<ExpenseCategory[]> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return snapshot.docs.map(fromSnapshot).toSorted((a, b) => a.name.localeCompare(b.name));
}

export async function createExpenseCategory(data: ExpenseCategoryFormValues): Promise<string> {
  const uid = await requireUid();
  const ref = doc(collection(getFirebaseDb(), COLLECTION));
  await setDoc(ref, {
    ...data,
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid
  });
  return ref.id;
}

export async function updateExpenseCategory(
  id: string,
  data: ExpenseCategoryFormValues
): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    ...data,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}

export async function setExpenseCategoryActive(id: string, isActive: boolean): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    isActive,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}
