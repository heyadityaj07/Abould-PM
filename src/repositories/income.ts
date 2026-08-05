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
import type { Income, IncomeFormValues } from '@/features/income/schemas/income';
import type { IncomeSearchParams } from '@/features/income/lib/search-params';

const COLLECTION = 'income';

function toIso(value: unknown): string {
  return value instanceof Timestamp ? value.toDate().toISOString() : new Date().toISOString();
}

function fromSnapshot(snapshot: QueryDocumentSnapshot<DocumentData>): Income {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    clientId: data.clientId,
    clientName: data.clientName,
    projectId: data.projectId,
    revenueSourceId: data.revenueSourceId,
    originalCurrency: data.originalCurrency,
    originalAmount: data.originalAmount,
    exchangeRate: data.exchangeRate,
    convertedCurrency: data.convertedCurrency,
    convertedAmount: data.convertedAmount,
    taxRate: data.taxRate,
    taxAmount: data.taxAmount,
    grossAmount: data.grossAmount,
    netAmount: data.netAmount,
    transactionDate: data.transactionDate,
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

export interface PaginatedIncome {
  data: Income[];
  pageCount: number;
}

// Reads stay direct client-side Firestore, same small-dataset in-memory
// sort/paginate tradeoff as repositories/clients.ts and repositories/expenses.ts.
// Writes below go through Cloud Functions instead — see AGENTS.md Section 7.
export async function getIncomeList(params: IncomeSearchParams): Promise<PaginatedIncome> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  const income = snapshot.docs.map(fromSnapshot);

  const [sortRule] = params.sort;
  if (sortRule) {
    const { id, desc } = sortRule;
    income.sort((a, b) => {
      const aValue = String(a[id as keyof Income] ?? '');
      const bValue = String(b[id as keyof Income] ?? '');
      return desc ? bValue.localeCompare(aValue) : aValue.localeCompare(bValue);
    });
  }

  const pageCount = Math.max(1, Math.ceil(income.length / params.perPage));
  const start = (params.page - 1) * params.perPage;
  const data = income.slice(start, start + params.perPage);

  return { data, pageCount };
}

export async function getIncome(id: string): Promise<Income | null> {
  await waitForAuthReady();
  const snapshot = await getDoc(doc(getFirebaseDb(), COLLECTION, id));
  if (!snapshot.exists()) return null;
  return fromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>);
}

export async function createIncome(data: IncomeFormValues): Promise<string> {
  await waitForAuthReady();
  const call = httpsCallable<IncomeFormValues, { id: string }>(
    getFirebaseFunctions(),
    'createIncome'
  );
  const result = await call(data);
  return result.data.id;
}

export async function archiveIncome(id: string): Promise<void> {
  await waitForAuthReady();
  const call = httpsCallable<{ id: string }, { ok: true }>(getFirebaseFunctions(), 'archiveIncome');
  await call({ id });
}
