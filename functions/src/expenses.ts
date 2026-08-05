import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import * as z from 'zod';

const createExpenseSchema = z.object({
  clientId: z.string().min(1),
  projectId: z.string().optional(),
  expenseCategoryId: z.string().min(1),
  originalCurrency: z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code'),
  originalAmount: z.number().positive(),
  exchangeRate: z.number().positive(),
  recipient: z.string().optional(),
  expenseDate: z.string().min(1),
  notes: z.string().optional()
});

const archiveExpenseSchema = z.object({
  id: z.string().min(1)
});

function requireAuth(uid: string | undefined): string {
  if (!uid) {
    throw new HttpsError('unauthenticated', 'You must be signed in to do this.');
  }
  return uid;
}

export const createExpense = onCall(async (request) => {
  const uid = requireAuth(request.auth?.uid);
  const parsed = createExpenseSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError('invalid-argument', 'Invalid expense data.', parsed.error.flatten());
  }
  const data = parsed.data;

  const db = getFirestore();
  const clientSnapshot = await db.collection('clients').doc(data.clientId).get();
  if (!clientSnapshot.exists) {
    throw new HttpsError('not-found', 'Selected client no longer exists.');
  }

  const convertedAmount = data.originalAmount * data.exchangeRate;

  const ref = db.collection('expenses').doc();
  await ref.set({
    ...data,
    clientName: clientSnapshot.data()?.companyName ?? '',
    convertedAmount,
    status: 'Recorded',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    createdBy: uid
  });

  await db.collection('auditLogs').add({
    entityType: 'Expense',
    entityId: ref.id,
    action: 'Created',
    performedBy: uid,
    performedAt: FieldValue.serverTimestamp()
  });

  return { id: ref.id };
});

export const archiveExpense = onCall(async (request) => {
  const uid = requireAuth(request.auth?.uid);
  const parsed = archiveExpenseSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError('invalid-argument', 'Invalid request.', parsed.error.flatten());
  }

  const db = getFirestore();
  const ref = db.collection('expenses').doc(parsed.data.id);
  const snapshot = await ref.get();
  if (!snapshot.exists) {
    throw new HttpsError('not-found', 'Expense not found.');
  }

  await ref.update({
    status: 'Archived',
    archivedAt: FieldValue.serverTimestamp(),
    archivedBy: uid,
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: uid
  });

  await db.collection('auditLogs').add({
    entityType: 'Expense',
    entityId: ref.id,
    action: 'Archived',
    performedBy: uid,
    performedAt: FieldValue.serverTimestamp()
  });

  return { ok: true };
});
