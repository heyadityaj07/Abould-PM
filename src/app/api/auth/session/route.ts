import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as z from 'zod';
import { getAdminAuth } from '@/lib/firebase/admin';
import { upsertUserOnLogin } from '@/repositories/users';
import { SESSION_COOKIE_NAME } from '@/lib/session-cookie';

const SESSION_EXPIRES_IN_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

const sessionRequestSchema = z.object({
  idToken: z.string().min(1)
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = sessionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  try {
    const adminAuth = getAdminAuth();
    const decoded = await adminAuth.verifyIdToken(parsed.data.idToken);
    const sessionCookie = await adminAuth.createSessionCookie(parsed.data.idToken, {
      expiresIn: SESSION_EXPIRES_IN_MS
    });

    await upsertUserOnLogin(decoded.uid, {
      fullName: decoded.name ?? decoded.email ?? 'Unknown',
      email: decoded.email ?? ''
    });

    (await cookies()).set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_EXPIRES_IN_MS / 1000
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Failed to create session:', error);
    return NextResponse.json({ error: 'Unable to create session' }, { status: 401 });
  }
}

export async function DELETE() {
  (await cookies()).delete(SESSION_COOKIE_NAME);
  return NextResponse.json({ ok: true });
}
