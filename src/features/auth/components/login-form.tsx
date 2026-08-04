'use client';

import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { useLogin } from '@/features/auth/hooks/use-login';
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas/login';

export function LoginForm() {
  const loginMutation = useLogin();

  const form = useAppForm({
    defaultValues: { email: '', password: '' } as LoginFormValues,
    validators: { onSubmit: loginSchema },
    onSubmit: async ({ value }) => {
      await loginMutation.mutateAsync(value).catch(() => {});
    }
  });

  const { FormTextField } = useFormFields<LoginFormValues>();

  return (
    <form.AppForm>
      <form.Form className='space-y-4'>
        <FormTextField name='email' label='Email' type='email' autoComplete='email' required />
        <FormTextField
          name='password'
          label='Password'
          type='password'
          autoComplete='current-password'
          required
        />
        <form.SubmitButton className='w-full'>Sign in</form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}
