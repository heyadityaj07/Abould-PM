import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import * as z from 'zod';

// Placeholder until Settings (currency config) is built — see AGENTS.md
// Section 6, "settings" collection notes.
const BASE_CURRENCY = 'INR';

const createIncomeSchema = z.object({
  clientId: z.string().min(1),
  projectId: z.string().optional(),
  revenueSourceId: z.string().min(1),
  originalCurrency: z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code'),
  originalAmount: z.number().positive(),
  exchangeRate: z.number().positive(),
  taxRate: z.number().min(0).max(100),
  transactionDate: z.string().min(1),
  notes: z.string().optional()
});

const archiveIncomeSchema = z.object({
  id: z.string().min(1)
});

function requireAuth(uid: string | undefined): string {
  if (!uid) {
    throw new HttpsError('unauthenticated', 'You must be signed in to do this.');
  }
  return uid;
}

export const createIncome = onCall(async (request) => {
  const uid = requireAuth(request.auth?.uid);
  const parsed = createIncomeSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError('invalid-argument', 'Invalid income data.', parsed.error.flatten());
  }
  const data = parsed.data;

  const db = getFirestore();
  const clientSnapshot = await db.collection('clients').doc(data.clientId).get();
  if (!clientSnapshot.exists) {
    throw new HttpsError('not-found', 'Selected client no longer exists.');
  }

  const convertedAmount = data.originalAmount * data.exchangeRate;
  const grossAmount = convertedAmount;
  const taxAmount = grossAmount * (data.taxRate / 100);
  const netAmount = grossAmount - taxAmount;

  const ref = db.collection('income').doc();
  await ref.set({
    ...data,
    clientName: clientSnapshot.data()?.companyName ?? '',
    convertedCurrency: BASE_CURRENCY,
    convertedAmount,
    grossAmount,
    taxAmount,
    netAmount,
    status: 'Recorded',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    createdBy: uid
  });

  await db.collection('auditLogs').add({
    entityType: 'Income',
    entityId: ref.id,
    action: 'Created',
    performedBy: uid,
    performedAt: FieldValue.serverTimestamp()
  });

  return { id: ref.id };
});

export const archiveIncome = onCall(async (request) => {
  const uid = requireAuth(request.auth?.uid);
  const parsed = archiveIncomeSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError('invalid-argument', 'Invalid request.', parsed.error.flatten());
  }

  const db = getFirestore();
  const ref = db.collection('income').doc(parsed.data.id);
  const snapshot = await ref.get();
  if (!snapshot.exists) {
    throw new HttpsError('not-found', 'Income record not found.');
  }

  await ref.update({
    status: 'Archived',
    archivedAt: FieldValue.serverTimestamp(),
    archivedBy: uid,
    updatedAt: FieldValue.serverTimestamp(),
    updatedBy: uid
  });

  await db.collection('auditLogs').add({
    entityType: 'Income',
    entityId: ref.id,
    action: 'Archived',
    performedBy: uid,
    performedAt: FieldValue.serverTimestamp()
  });

  return { ok: true };
});
