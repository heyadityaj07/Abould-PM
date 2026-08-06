import {
  collection,
  query,
  where,
  getDocs,
  type DocumentData,
  type QueryDocumentSnapshot
} from 'firebase/firestore';
import { getFirebaseDb } from '@/lib/firebase/db';
import { waitForAuthReady } from '@/lib/firebase/auth';
import type { InvoiceItem } from '@/features/invoices/schemas/invoice';

const COLLECTION = 'invoiceItems';

function fromSnapshot(snapshot: QueryDocumentSnapshot<DocumentData>): InvoiceItem {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    invoiceId: data.invoiceId,
    description: data.description,
    quantity: data.quantity,
    unitRate: data.unitRate,
    taxRate: data.taxRate,
    subtotal: data.subtotal
  };
}

// Flat top-level collection per docs/engineering/02-firestore-data-model.md
// ("Invoice Items are assumed to exist independently rather than being
// embedded"), queried by invoiceId rather than nested under the invoice.
export async function getInvoiceItems(invoiceId: string): Promise<InvoiceItem[]> {
  await waitForAuthReady();
  const q = query(collection(getFirebaseDb(), COLLECTION), where('invoiceId', '==', invoiceId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(fromSnapshot);
}
