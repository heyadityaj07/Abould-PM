import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
  writeBatch,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase/db';
import { waitForAuthReady } from '@/lib/firebase/auth';
import { getClient } from '@/repositories/clients';
import type {
  Invoice,
  InvoiceFormValues,
  InvoiceItemFormValues,
  InvoiceStatus
} from '@/features/invoices/schemas/invoice';
import type { InvoicesSearchParams } from '@/features/invoices/lib/search-params';

const COLLECTION = 'invoices';
const ITEMS_COLLECTION = 'invoiceItems';

function toIso(value: unknown): string {
  return value instanceof Timestamp ? value.toDate().toISOString() : new Date().toISOString();
}

function fromSnapshot(snapshot: QueryDocumentSnapshot<DocumentData>): Invoice {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    invoiceNumber: data.invoiceNumber,
    clientId: data.clientId,
    clientName: data.clientName,
    projectId: data.projectId,
    currency: data.currency,
    subtotal: data.subtotal,
    taxAmount: data.taxAmount,
    totalAmount: data.totalAmount,
    issueDate: data.issueDate,
    dueDate: data.dueDate,
    notes: data.notes,
    status: data.status,
    pdfGeneratedAt: data.pdfGeneratedAt ? toIso(data.pdfGeneratedAt) : undefined,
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

export interface PaginatedInvoices {
  data: Invoice[];
  pageCount: number;
}

// Reads stay direct client-side Firestore, same small-dataset in-memory
// sort/paginate tradeoff as the other financial modules. Writes below
// SHOULD go through Cloud Functions per AGENTS.md Section 7 (totals and
// PDF generation are financial calculations) but are direct here as a
// temporary workaround — see project_no_billing_workaround memory.
export async function getInvoices(params: InvoicesSearchParams): Promise<PaginatedInvoices> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  const invoices = snapshot.docs.map(fromSnapshot);

  const [sortRule] = params.sort;
  if (sortRule) {
    const { id, desc } = sortRule;
    invoices.sort((a, b) => {
      const aValue = String(a[id as keyof Invoice] ?? '');
      const bValue = String(b[id as keyof Invoice] ?? '');
      return desc ? bValue.localeCompare(aValue) : aValue.localeCompare(bValue);
    });
  }

  const pageCount = Math.max(1, Math.ceil(invoices.length / params.perPage));
  const start = (params.page - 1) * params.perPage;
  const data = invoices.slice(start, start + params.perPage);

  return { data, pageCount };
}

// Unpaginated read for aggregation (Dashboard). Same small-dataset
// tradeoff as the paginated list above.
export async function getAllInvoices(): Promise<Invoice[]> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return snapshot.docs.map(fromSnapshot);
}

export async function getInvoice(id: string): Promise<Invoice | null> {
  await waitForAuthReady();
  const snapshot = await getDoc(doc(getFirebaseDb(), COLLECTION, id));
  if (!snapshot.exists()) return null;
  return fromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>);
}

// Sequential display numbering computed from the current count. Not
// atomic/race-safe under concurrent writes — the data model doc's
// `system/counters` collection is the documented fix for that, deferred
// since this is a single-admin internal tool for now.
async function nextInvoiceNumber(): Promise<string> {
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return `INV-${String(snapshot.size + 1).padStart(4, '0')}`;
}

export async function createInvoice(
  data: InvoiceFormValues,
  items: InvoiceItemFormValues[]
): Promise<string> {
  const uid = await requireUid();
  const client = await getClient(data.clientId);
  if (!client) throw new Error('Selected client no longer exists.');
  if (items.length === 0) throw new Error('At least one line item is required.');

  const itemSubtotals = items.map((item) => item.quantity * item.unitRate);
  const subtotal = itemSubtotals.reduce((sum, value) => sum + value, 0);
  const taxAmount = items.reduce(
    (sum, item, index) => sum + itemSubtotals[index] * (item.taxRate / 100),
    0
  );
  const totalAmount = subtotal + taxAmount;
  const invoiceNumber = await nextInvoiceNumber();

  const db = getFirebaseDb();
  const invoiceRef = doc(collection(db, COLLECTION));
  const batch = writeBatch(db);

  batch.set(invoiceRef, {
    ...data,
    invoiceNumber,
    clientName: client.companyName,
    subtotal,
    taxAmount,
    totalAmount,
    status: 'Draft',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid
  });

  items.forEach((item, index) => {
    const itemRef = doc(collection(db, ITEMS_COLLECTION));
    batch.set(itemRef, {
      ...item,
      invoiceId: invoiceRef.id,
      subtotal: itemSubtotals[index]
    });
  });

  await batch.commit();
  return invoiceRef.id;
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    status,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}

export async function markInvoicePdfGenerated(id: string): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    status: 'Generated',
    pdfGeneratedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}
