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
  useCreateRevenueSource,
  useUpdateRevenueSource
} from '@/features/settings/hooks/use-settings';
import {
  revenueSourceFormSchema,
  type RevenueSource,
  type RevenueSourceFormValues
} from '@/features/settings/schemas/revenue-source';

export function RevenueSourceFormDialog({
  trigger,
  source
}: {
  trigger: React.ReactElement;
  source?: RevenueSource;
}) {
  const [open, setOpen] = React.useState(false);
  const createMutation = useCreateRevenueSource();
  const updateMutation = useUpdateRevenueSource(source?.id ?? '');
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (values: RevenueSourceFormValues) => {
    if (source) {
      await updateMutation.mutateAsync(values).catch(() => {});
    } else {
      await createMutation.mutateAsync(values).catch(() => {});
    }
    setOpen(false);
  };

  const form = useAppForm({
    defaultValues: {
      name: source?.name ?? '',
      description: source?.description ?? ''
    } as RevenueSourceFormValues,
    validators: { onSubmit: revenueSourceFormSchema },
    onSubmit: async ({ value }) => {
      await handleSubmit(value);
    }
  });

  const { FormTextField } = useFormFields<RevenueSourceFormValues>();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{source ? 'Edit revenue source' : 'Add revenue source'}</DialogTitle>
          <DialogDescription>
            Revenue sources appear in the Income form's revenue source dropdown.
          </DialogDescription>
        </DialogHeader>
        <form.AppForm>
          <form.Form id='revenue-source-form' className='space-y-4'>
            <FormTextField name='name' label='Name' required />
            <FormTextField name='description' label='Description' />
          </form.Form>
        </form.AppForm>
        <DialogFooter>
          <Button type='submit' form='revenue-source-form' disabled={isPending}>
            {isPending && <Icons.spinner className='animate-spin' />}
            {source ? 'Save changes' : 'Add revenue source'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
