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
import type { Client, ClientFormValues, ClientStatus } from '@/features/clients/schemas/client';
import type { ClientsSearchParams } from '@/features/clients/lib/search-params';

const COLLECTION = 'clients';

function toIso(value: unknown): string {
  return value instanceof Timestamp ? value.toDate().toISOString() : new Date().toISOString();
}

function fromSnapshot(snapshot: QueryDocumentSnapshot<DocumentData>): Client {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    name: data.name,
    companyName: data.companyName,
    email: data.email,
    phone: data.phone,
    billingAddress: data.billingAddress,
    taxId: data.taxId,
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

async function requireUid(): Promise<string> {
  const auth = await waitForAuthReady();
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  return uid;
}

export interface PaginatedClients {
  data: Client[];
  pageCount: number;
}

// Fetches the full collection and sorts/paginates in memory. Abould PM is a
// single internal tenant with a small client list, so this avoids needing a
// Firestore composite index per sortable column. Revisit with cursor-based
// pagination if the client list grows into the thousands.
export async function getClients(params: ClientsSearchParams): Promise<PaginatedClients> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  const clients = snapshot.docs.map(fromSnapshot);

  const [sortRule] = params.sort;
  if (sortRule) {
    const { id, desc } = sortRule;
    clients.sort((a, b) => {
      const aValue = String(a[id as keyof Client] ?? '');
      const bValue = String(b[id as keyof Client] ?? '');
      return desc ? bValue.localeCompare(aValue) : aValue.localeCompare(bValue);
    });
  }

  const pageCount = Math.max(1, Math.ceil(clients.length / params.perPage));
  const start = (params.page - 1) * params.perPage;
  const data = clients.slice(start, start + params.perPage);

  return { data, pageCount };
}

export interface ClientOption {
  id: string;
  companyName: string;
}

// Lightweight list for dropdowns (e.g. selecting a Client on a Project form).
// Excludes archived clients — you wouldn't create new work against one.
export async function getClientOptions(): Promise<ClientOption[]> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return snapshot.docs
    .map(fromSnapshot)
    .filter((client) => client.status !== 'Archived')
    .map((client) => ({ id: client.id, companyName: client.companyName }))
    .toSorted((a, b) => a.companyName.localeCompare(b.companyName));
}

export async function getClient(id: string): Promise<Client | null> {
  await waitForAuthReady();
  const snapshot = await getDoc(doc(getFirebaseDb(), COLLECTION, id));
  if (!snapshot.exists()) return null;
  return fromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>);
}

export async function createClient(data: ClientFormValues): Promise<string> {
  const uid = await requireUid();
  const ref = doc(collection(getFirebaseDb(), COLLECTION));
  await setDoc(ref, {
    ...data,
    status: 'Active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid
  });
  return ref.id;
}

export async function updateClient(id: string, data: ClientFormValues): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    ...data,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}

export async function updateClientStatus(id: string, status: ClientStatus): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    status,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}

export async function archiveClient(id: string): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    status: 'Archived',
    archivedAt: serverTimestamp(),
    archivedBy: uid,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}
