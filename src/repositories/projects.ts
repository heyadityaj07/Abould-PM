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
import type {
  Project,
  ProjectFormValues,
  ProjectStatus
} from '@/features/projects/schemas/project';
import type { ProjectsSearchParams } from '@/features/projects/lib/search-params';

const COLLECTION = 'projects';

function toIso(value: unknown): string {
  return value instanceof Timestamp ? value.toDate().toISOString() : new Date().toISOString();
}

function fromSnapshot(snapshot: QueryDocumentSnapshot<DocumentData>): Project {
  const data = snapshot.data();
  return {
    id: snapshot.id,
    clientId: data.clientId,
    clientName: data.clientName,
    name: data.name,
    description: data.description,
    status: data.status,
    startDate: data.startDate,
    endDate: data.endDate,
    currency: data.currency,
    notes: data.notes,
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

export interface PaginatedProjects {
  data: Project[];
  pageCount: number;
}

// Fetches the full collection and sorts/paginates in memory — same
// small-dataset tradeoff as repositories/clients.ts.
export async function getProjects(params: ProjectsSearchParams): Promise<PaginatedProjects> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  const projects = snapshot.docs.map(fromSnapshot);

  const [sortRule] = params.sort;
  if (sortRule) {
    const { id, desc } = sortRule;
    projects.sort((a, b) => {
      const aValue = String(a[id as keyof Project] ?? '');
      const bValue = String(b[id as keyof Project] ?? '');
      return desc ? bValue.localeCompare(aValue) : aValue.localeCompare(bValue);
    });
  }

  const pageCount = Math.max(1, Math.ceil(projects.length / params.perPage));
  const start = (params.page - 1) * params.perPage;
  const data = projects.slice(start, start + params.perPage);

  return { data, pageCount };
}

export interface ProjectOption {
  id: string;
  name: string;
}

// Lightweight list for dropdowns (e.g. selecting a Project on an Expense
// or Income form). Filtered to a client since a project always belongs to
// exactly one client. Excludes archived projects.
export async function getProjectOptions(clientId: string): Promise<ProjectOption[]> {
  if (!clientId) return [];
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return snapshot.docs
    .map(fromSnapshot)
    .filter((project) => project.clientId === clientId && project.status !== 'Archived')
    .map((project) => ({ id: project.id, name: project.name }))
    .toSorted((a, b) => a.name.localeCompare(b.name));
}

// Unpaginated read for aggregation (Dashboard). Same small-dataset
// tradeoff as the paginated list above.
export async function getAllProjects(): Promise<Project[]> {
  await waitForAuthReady();
  const snapshot = await getDocs(collection(getFirebaseDb(), COLLECTION));
  return snapshot.docs.map(fromSnapshot);
}

export async function getProject(id: string): Promise<Project | null> {
  await waitForAuthReady();
  const snapshot = await getDoc(doc(getFirebaseDb(), COLLECTION, id));
  if (!snapshot.exists()) return null;
  return fromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>);
}

export async function createProject(data: ProjectFormValues): Promise<string> {
  const uid = await requireUid();
  const client = await getClient(data.clientId);
  if (!client) throw new Error('Selected client no longer exists');

  const ref = doc(collection(getFirebaseDb(), COLLECTION));
  await setDoc(ref, {
    ...data,
    clientName: client.companyName,
    status: 'Draft',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid
  });
  return ref.id;
}

export async function updateProject(id: string, data: ProjectFormValues): Promise<void> {
  const uid = await requireUid();
  const client = await getClient(data.clientId);
  if (!client) throw new Error('Selected client no longer exists');

  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    ...data,
    clientName: client.companyName,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}

export async function updateProjectStatus(id: string, status: ProjectStatus): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    status,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}

export async function archiveProject(id: string): Promise<void> {
  const uid = await requireUid();
  await updateDoc(doc(getFirebaseDb(), COLLECTION, id), {
    status: 'Archived',
    archivedAt: serverTimestamp(),
    archivedBy: uid,
    updatedAt: serverTimestamp(),
    updatedBy: uid
  });
}
