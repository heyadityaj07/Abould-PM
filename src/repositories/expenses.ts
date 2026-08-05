import {
  collection,
  doc,
  getDoc,
  getDocs,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { getFirebaseDb } from '@/lib/firebase/db';
import { getFirebaseFunctions } from '@/lib/firebase/functions';
import { waitForAuthReady } from '@/lib/firebase/auth';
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

// Reads stay direct client-side Firestore, same small-dataset in-memory
// sort/paginate tradeoff as repositories/clients.ts and repositories/projects.ts.
// Writes below go through Cloud Functions instead — see AGENTS.md Section 7.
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

export async function getExpense(id: string): Promise<Expense | null> {
  await waitForAuthReady();
  const snapshot = await getDoc(doc(getFirebaseDb(), COLLECTION, id));
  if (!snapshot.exists()) return null;
  return fromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>);
}

export async function createExpense(data: ExpenseFormValues): Promise<string> {
  await waitForAuthReady();
  const call = httpsCallable<ExpenseFormValues, { id: string }>(
    getFirebaseFunctions(),
    'createExpense'
  );
  const result = await call(data);
  return result.data.id;
}

export async function archiveExpense(id: string): Promise<void> {
  await waitForAuthReady();
  const call = httpsCallable<{ id: string }, { ok: true }>(
    getFirebaseFunctions(),
    'archiveExpense'
  );
  await call({ id });
}
