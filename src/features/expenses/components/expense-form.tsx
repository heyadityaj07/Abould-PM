'use client';

import { useStore } from '@tanstack/react-form';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { useClientOptions } from '@/features/clients/hooks/use-clients';
import { useProjectOptions } from '@/features/projects/hooks/use-projects';
import { useExpenseCategoryOptions } from '@/features/expenses/hooks/use-expenses';
import { expenseFormSchema, type ExpenseFormValues } from '@/features/expenses/schemas/expense';

const emptyValues: ExpenseFormValues = {
  clientId: '',
  projectId: '',
  expenseCategoryId: '',
  originalCurrency: '',
  originalAmount: 0,
  exchangeRate: 1,
  recipient: '',
  expenseDate: '',
  notes: ''
};

export function useExpenseForm({
  onSubmit
}: {
  onSubmit: (values: ExpenseFormValues) => void | Promise<void>;
}) {
  return useAppForm({
    defaultValues: emptyValues,
    validators: { onSubmit: expenseFormSchema },
    onSubmit: async ({ value }) => {
      await onSubmit({ ...value, projectId: value.projectId || undefined });
    }
  });
}

export function ExpenseFormFields({ form }: { form: ReturnType<typeof useExpenseForm> }) {
  const { FormTextField, FormSelectField, FormTextareaField } = useFormFields<ExpenseFormValues>();
  const { data: clientOptions } = useClientOptions();
  const { data: categoryOptions } = useExpenseCategoryOptions();
  const selectedClientId = useStore(form.store, (s) => s.values.clientId);
  const { data: projectOptions } = useProjectOptions(selectedClientId);

  return (
    <form.AppForm>
      <form.Form id='expense-form' className='space-y-4 p-0 md:p-0'>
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
          name='expenseCategoryId'
          label='Category'
          required
          placeholder='Select a category'
          options={(categoryOptions ?? []).map((category) => ({
            value: category.id,
            label: category.name
          }))}
        />
        <FormTextField name='originalCurrency' label='Currency' placeholder='USD' required />
        <FormTextField name='originalAmount' label='Amount' type='number' required />
        <FormTextField name='exchangeRate' label='Exchange rate' type='number' required />
        <FormTextField name='recipient' label='Recipient' />
        <FormTextField name='expenseDate' label='Expense date' type='date' required />
        <FormTextareaField name='notes' label='Internal notes' />
      </form.Form>
    </form.AppForm>
  );
}
