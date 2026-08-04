'use client';

import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import {
  clientFormSchema,
  type Client,
  type ClientFormValues
} from '@/features/clients/schemas/client';

const emptyValues: ClientFormValues = {
  name: '',
  companyName: '',
  email: '',
  phone: '',
  billingAddress: '',
  taxId: '',
  preferredCurrency: '',
  notes: ''
};

export function useClientForm({
  client,
  onSubmit
}: {
  client?: Client;
  onSubmit: (values: ClientFormValues) => void | Promise<void>;
}) {
  return useAppForm({
    defaultValues: (client ?? emptyValues) as ClientFormValues,
    validators: { onSubmit: clientFormSchema },
    onSubmit: async ({ value }) => {
      await onSubmit(value);
    }
  });
}

export function ClientFormFields({ form }: { form: ReturnType<typeof useClientForm> }) {
  const { FormTextField, FormTextareaField } = useFormFields<ClientFormValues>();

  return (
    <form.AppForm>
      <form.Form id='client-form' className='space-y-4 p-0 md:p-0'>
        <FormTextField name='name' label='Contact name' required />
        <FormTextField name='companyName' label='Company name' required />
        <FormTextField name='email' label='Email' type='email' required />
        <FormTextField name='phone' label='Phone' />
        <FormTextField
          name='preferredCurrency'
          label='Preferred currency'
          placeholder='USD'
          required
        />
        <FormTextField name='taxId' label='Tax ID' />
        <FormTextareaField name='billingAddress' label='Billing address' />
        <FormTextareaField name='notes' label='Internal notes' />
      </form.Form>
    </form.AppForm>
  );
}
