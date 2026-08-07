'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import {
  useCreateExpenseCategory,
  useUpdateExpenseCategory
} from '@/features/settings/hooks/use-settings';
import {
  expenseCategoryFormSchema,
  type ExpenseCategory,
  type ExpenseCategoryFormValues
} from '@/features/settings/schemas/expense-category';

export function ExpenseCategoryFormDialog({
  trigger,
  category
}: {
  trigger: React.ReactElement;
  category?: ExpenseCategory;
}) {
  const [open, setOpen] = React.useState(false);
  const createMutation = useCreateExpenseCategory();
  const updateMutation = useUpdateExpenseCategory(category?.id ?? '');
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (values: ExpenseCategoryFormValues) => {
    if (category) {
      await updateMutation.mutateAsync(values).catch(() => {});
    } else {
      await createMutation.mutateAsync(values).catch(() => {});
    }
    setOpen(false);
  };

  const form = useAppForm({
    defaultValues: {
      name: category?.name ?? '',
      description: category?.description ?? '',
      requiresRecipient: category?.requiresRecipient ?? false
    } as ExpenseCategoryFormValues,
    validators: { onSubmit: expenseCategoryFormSchema },
    onSubmit: async ({ value }) => {
      await handleSubmit(value);
    }
  });

  const { FormTextField, FormSwitchField } = useFormFields<ExpenseCategoryFormValues>();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{category ? 'Edit category' : 'Add expense category'}</DialogTitle>
          <DialogDescription>
            Categories appear in the Expense form's category dropdown.
          </DialogDescription>
        </DialogHeader>
        <form.AppForm>
          <form.Form id='expense-category-form' className='space-y-4'>
            <FormTextField name='name' label='Name' required />
            <FormTextField name='description' label='Description' />
            <FormSwitchField name='requiresRecipient' label='Requires recipient' />
          </form.Form>
        </form.AppForm>
        <DialogFooter>
          <Button type='submit' form='expense-category-form' disabled={isPending}>
            {isPending && <Icons.spinner className='animate-spin' />}
            {category ? 'Save changes' : 'Add category'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
