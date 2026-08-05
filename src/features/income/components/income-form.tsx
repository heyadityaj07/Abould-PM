'use client';

import { useStore } from '@tanstack/react-form';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { useClientOptions } from '@/features/clients/hooks/use-clients';
import { useProjectOptions } from '@/features/projects/hooks/use-projects';
import { useRevenueSourceOptions } from '@/features/income/hooks/use-income';
import { incomeFormSchema, type IncomeFormValues } from '@/features/income/schemas/income';

const emptyValues: IncomeFormValues = {
  clientId: '',
  projectId: '',
  revenueSourceId: '',
  originalCurrency: '',
  originalAmount: 0,
  exchangeRate: 1,
  taxRate: 0,
  transactionDate: '',
  notes: ''
};

export function useIncomeForm({
  onSubmit
}: {
  onSubmit: (values: IncomeFormValues) => void | Promise<void>;
}) {
  return useAppForm({
    defaultValues: emptyValues,
    validators: { onSubmit: incomeFormSchema },
    onSubmit: async ({ value }) => {
      await onSubmit({ ...value, projectId: value.projectId || undefined });
    }
  });
}

export function IncomeFormFields({ form }: { form: ReturnType<typeof useIncomeForm> }) {
  const { FormTextField, FormSelectField, FormTextareaField } = useFormFields<IncomeFormValues>();
  const { data: clientOptions } = useClientOptions();
  const { data: sourceOptions } = useRevenueSourceOptions();
  const selectedClientId = useStore(form.store, (s) => s.values.clientId);
  const { data: projectOptions } = useProjectOptions(selectedClientId);

  return (
    <form.AppForm>
      <form.Form id='income-form' className='space-y-4 p-0 md:p-0'>
        <FormSelectField
          name='clientId'
          label='Client'
          required
          placeholder='Select a client'
          options={(clientOptions ?? []).map((client) => ({
            value: client.id,
            label: client.companyName
          }))}
          listeners={{
            onChange: ({ fieldApi }) => {
              fieldApi.form.setFieldValue('projectId', '');
            }
          }}
        />
        <FormSelectField
          name='projectId'
          label='Project'
          placeholder={selectedClientId ? 'Select a project (optional)' : 'Select a client first'}
          options={(projectOptions ?? []).map((project) => ({
            value: project.id,
            label: project.name
          }))}
        />
        <FormSelectField
          name='revenueSourceId'
          label='Revenue source'
          required
          placeholder='Select a revenue source'
          options={(sourceOptions ?? []).map((source) => ({
            value: source.id,
            label: source.name
          }))}
        />
        <FormTextField name='originalCurrency' label='Currency' placeholder='USD' required />
        <FormTextField name='originalAmount' label='Amount' type='number' required />
        <FormTextField name='exchangeRate' label='Exchange rate' type='number' required />
        <FormTextField name='taxRate' label='Tax rate (%)' type='number' required />
        <FormTextField name='transactionDate' label='Transaction date' type='date' required />
        <FormTextareaField name='notes' label='Internal notes' />
      </form.Form>
    </form.AppForm>
  );
}
