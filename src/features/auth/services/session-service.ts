import { signIn, signOutUser } from '@/repositories/auth';
import type { LoginFormValues } from '@/features/auth/schemas/login';

export async function login({ email, password }: LoginFormValues): Promise<void> {
  const user = await signIn(email, password);
  const idToken = await user.getIdToken();

  const response = await fetch('/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken })
  });

  if (!response.ok) {
    throw new Error('Unable to sign in. Please try again.');
  }
}

export async function logout(): Promise<void> {
  await fetch('/api/auth/session', { method: 'DELETE' });
  await signOutUser();
}
