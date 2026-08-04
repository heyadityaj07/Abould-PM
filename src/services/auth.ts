import 'server-only';

import { cookies } from 'next/headers';
import { getAdminAuth } from '@/lib/firebase/admin';
import { getUser } from '@/repositories/users';
import { SESSION_COOKIE_NAME } from '@/lib/session-cookie';
import type { AppUser } from '@/types/user';

export async function getCurrentUser(): Promise<AppUser | null> {
  const sessionCookie = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;

  try {
    const decoded = await getAdminAuth().verifySessionCookie(sessionCookie, true);
    const user = await getUser(decoded.uid);
    return user?.isActive ? user : null;
  } catch {
    return null;
  }
}
