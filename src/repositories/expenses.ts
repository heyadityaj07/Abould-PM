import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
  type QueryDocumentSnapshot
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase/db';
import { waitForAuthReady } from '@/lib/firebase/auth';
import { getClient } from '@/repositories/clients';
import type { Expense, ExpenseFormValues } from '@/features/expenses/schemas/expense';
import type { ExpensesSearchParams } from '@/features/expenses/lib/search-params';

const COLLECTION = 'expenses';

function toIso(value: unknown): string {
  return value instanceof Timestamp ? value.toDate().toISOString() : new Date().toISOString();
}

function fromSnapshot(snapshot: QueryDocumentSnapshot<DocumentData>): Expense {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    clientId: data.clientId,
    clientName: data.clientName,
    projectId: data.projectId,
    expenseCategoryId: data.expenseCategoryId,
    originalCurrency: data.originalCurrency,
    originalAmount: data.originalAmount,
    exchangeRate: data.exchangeRate,
    convertedAmount: data.convertedAmount,
    recipient: data.recipient,
    expenseDate: data.expenseDate,
    notes: data.notes,
    status: data.status,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
    createdBy: data.createdBy,
    updatedBy: data.updatedBy,
    archivedAt: data.archivedAt ? toIso(data.archivedAt) : undefined,
    archivedBy: data.archivedBy
  };
}

export interface PaginatedExpenses {
  data: Expense[];
  pageCount: number;
}

async function requireUid(): Promise<string> {
  const auth = await waitForAuthReady();
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  return uid;
}

// Reads stay direct client-side Firestore, same small-dataset in-memory
// sort/paginate tradeoff as repositories/clients.ts and repositories/projects.ts.
// Writes below SHOULD go through Cloud Functions per AGENTS.md Section 7 —
// createExpense/archiveExpense already exist in functions/src/expenses.ts.
// Temporarily writing directly instead because `abouldfinance` isn't on the
// Blaze plan yet (Cloud Functions v2 requires it). Switch createExpense and
// archiveExpense below back to the httpsCallable versions once billing is
// enabled and the functions are deployed — see project_firebase_deploy_notes.
export async function getExpenses(params: ExpensesSearchParams): Promise<PaginatedExpenses> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  const expenses = snapshot.docs.map(fromSnapshot);

  const [sortRule] = params.sort;
  if (sortRule) {
    const { id, desc } = sortRule;
    expenses.sort((a, b) => {
      const aValue = String(a[id as keyof Expense] ?? '');
      const bValue = String(b[id as keyof Expense] ?? '');
      return desc ? bValue.localeCompare(aValue) : aValue.localeCompare(bValue);
    });
  }

  const pageCount = Math.max(1, Math.ceil(expenses.length / params.perPage));
  const start = (params.page - 1) * params.perPage;
  const data = expenses.slice(start, start + params.perPage);

  return { data, pageCount };
}

// Unpaginated read for aggregation (Reports). Same small-dataset tradeoff
// as the paginated list above.
export async function getAllExpenses(): Promise<Expense[]> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return snapshot.docs.map(fromSnapshot);
}

export async function getExpense(id: string): Promise<Expense | null> {
  await waitForAuthReady();
  const snapshot = await getDoc(doc(getFirebaseDb(), COLLECTION, id));
  if (!snapshot.exists()) return null;
  return fromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>);
}

export async function createExpense(data: ExpenseFormValues): Promise<string> {
  const uid = await requireUid();
  const client = await getClient(data.clientId);
  if (!client) throw new Error('Selected client no longer exists.');

  const convertedAmount = data.originalAmount * data.exchangeRate;

  const ref = doc(collection(getFirebaseDb(), COLLECTION));
  await setDoc(ref, {
    ...data,
    clientName: client.companyName,
    convertedAmount,
    status: 'Recorded',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid
  });
  return ref.id;
}

export async function archiveExpense(id: string): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    status: 'Archived',
    archivedAt: serverTimestamp(),
    archivedBy: uid,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}
