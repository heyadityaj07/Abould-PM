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
import type { Income, IncomeFormValues } from '@/features/income/schemas/income';
import type { IncomeSearchParams } from '@/features/income/lib/search-params';

const COLLECTION = 'income';

// Placeholder until Settings (currency config) is built — mirrors the
// same constant in functions/src/income.ts.
const BASE_CURRENCY = 'INR';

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

async function requireUid(): Promise<string> {
  const auth = await waitForAuthReady();
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  return uid;
}

// Reads stay direct client-side Firestore, same small-dataset in-memory
// sort/paginate tradeoff as repositories/clients.ts and repositories/expenses.ts.
// Writes below SHOULD go through Cloud Functions per AGENTS.md Section 7 —
// createIncome/archiveIncome already exist in functions/src/income.ts.
// Temporarily writing directly instead because `abouldfinance` isn't on the
// Blaze plan yet (Cloud Functions v2 requires it). Switch createIncome and
// archiveIncome below back to the httpsCallable versions once billing is
// enabled and the functions are deployed — see project_firebase_deploy_notes.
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

// Unpaginated read for aggregation (Reports). Same small-dataset tradeoff
// as the paginated list above.
export async function getAllIncome(): Promise<Income[]> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return snapshot.docs.map(fromSnapshot);
}

export async function getIncome(id: string): Promise<Income | null> {
  await waitForAuthReady();
  const snapshot = await getDoc(doc(getFirebaseDb(), COLLECTION, id));
  if (!snapshot.exists()) return null;
  return fromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>);
}

export async function createIncome(data: IncomeFormValues): Promise<string> {
  const uid = await requireUid();
  const client = await getClient(data.clientId);
  if (!client) throw new Error('Selected client no longer exists.');

  const convertedAmount = data.originalAmount * data.exchangeRate;
  const grossAmount = convertedAmount;
  const taxAmount = grossAmount * (data.taxRate / 100);
  const netAmount = grossAmount - taxAmount;

  const ref = doc(collection(getFirebaseDb(), COLLECTION));
  await setDoc(ref, {
    ...data,
    clientName: client.companyName,
    convertedCurrency: BASE_CURRENCY,
    convertedAmount,
    grossAmount,
    taxAmount,
    netAmount,
    status: 'Recorded',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid
  });
  return ref.id;
}

export async function archiveIncome(id: string): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    status: 'Archived',
    archivedAt: serverTimestamp(),
    archivedBy: uid,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}
