import 'server-only';

import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebase/admin';
import type { AppUser } from '@/types/user';

const COLLECTION = 'users';

export async function getUser(uid: string): Promise<AppUser | null> {
  const snapshot = await getAdminDb().collection(COLLECTION).doc(uid).get();
  if (!snapshot.exists) return null;

  const data = snapshot.data();
  return {
    id: snapshot.id,
    fullName: data?.fullName,
    email: data?.email,
    role: data?.role,
    isActive: data?.isActive
  };
}

export async function upsertUserOnLogin(
  uid: string,
  data: { fullName: string; email: string }
): Promise<void> {
  const ref = getAdminDb().collection(COLLECTION).doc(uid);
  const existing = await ref.get();

  if (existing.exists) {
    await ref.update({ ...data, updatedAt: FieldValue.serverTimestamp() });
    return;
  }

  await ref.set({
    ...data,
    role: 'Admin',
    isActive: true,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });
}
