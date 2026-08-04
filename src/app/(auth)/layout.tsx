import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign in',
  robots: {
    index: false,
    follow: false
  }
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10'>
      <div className='w-full max-w-sm'>{children}</div>
    </div>
  );
}
