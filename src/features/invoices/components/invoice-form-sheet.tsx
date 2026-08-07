'use client';

import * as React from 'react';
import { useStore } from '@tanstack/react-form';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { useClientOptions } from '@/features/clients/hooks/use-clients';
import { useProjectOptions } from '@/features/projects/hooks/use-projects';
import { useCreateInvoice } from '@/features/invoices/hooks/use-invoices';
import { InvoiceLineItemsEditor } from '@/features/invoices/components/invoice-line-items-editor';
import {
  invoiceFormSchema,
  type InvoiceFormValues,
  type InvoiceItemFormValues
} from '@/features/invoices/schemas/invoice';
import { CURRENCY_OPTIONS } from '@/constants/currencies';

const emptyValues: InvoiceFormValues = {
  clientId: '',
  projectId: '',
  currency: '',
  issueDate: '',
  dueDate: '',
  notes: ''
};

export function InvoiceFormSheet({ trigger }: { trigger: React.ReactElement }) {
  const [open, setOpen] = React.useState(false);
  const [items, setItems] = React.useState<InvoiceItemFormValues[]>([]);
  const createMutation = useCreateInvoice();
  const { data: clientOptions } = useClientOptions();

  const form = useAppForm({
    defaultValues: emptyValues,
    validators: { onSubmit: invoiceFormSchema },
    onSubmit: async ({ value }) => {
      if (items.length === 0) return;
      await createMutation
        .mutateAsync({ data: { ...value, projectId: value.projectId || undefined }, items })
        .catch(() => {});
      setOpen(false);
      setItems([]);
    }
  });

  const { FormSelectField, FormTextField, FormTextareaField } = useFormFields<InvoiceFormValues>();
  const selectedClientId = useStore(form.store, (s) => s.values.clientId);
  const { data: projectOptions } = useProjectOptions(selectedClientId);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger} />
      <SheetContent className='flex flex-col gap-0'>
        <SheetHeader>
          <SheetTitle>Create invoice</SheetTitle>
          <SheetDescription>Bill a client for completed work.</SheetDescription>
        </SheetHeader>
        <ScrollArea className='flex-1 px-4'>
          <form.AppForm>
            <form.Form id='invoice-form' className='space-y-4 p-0 md:p-0'>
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
                placeholder={
                  selectedClientId ? 'Select a project (optional)' : 'Select a client first'
                }
                options={(projectOptions ?? []).map((project) => ({
                  value: project.id,
                  label: project.name
                }))}
              />
              <FormSelectField
                name='currency'
                label='Currency'
                required
                placeholder='Select a currency'
                options={CURRENCY_OPTIONS}
              />
              <FormTextField name='issueDate' label='Issue date' type='date' required />
              <FormTextField name='dueDate' label='Due date' type='date' />
              <FormTextareaField name='notes' label='Internal notes' />
            </form.Form>
          </form.AppForm>
          <div className='mt-4'>
            <InvoiceLineItemsEditor items={items} onChange={setItems} />
          </div>
        </ScrollArea>
        <SheetFooter>
          <Button
            type='submit'
            form='invoice-form'
            disabled={createMutation.isPending || items.length === 0}
          >
            {createMutation.isPending && <Icons.spinner className='animate-spin' />}
            Create invoice
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
