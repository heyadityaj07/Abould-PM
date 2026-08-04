import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { login } from '@/features/auth/services/session-service';
import type { LoginFormValues } from '@/features/auth/schemas/login';

export function useLogin() {
  const router = useRouter();

  return useMutation({
    mutationFn: (values: LoginFormValues) => login(values),
    onSuccess: () => {
      router.push('/dashboard');
      router.refresh();
    },
    onError: () => {
      toast.error('Invalid email or password.');
    }
  });
}
