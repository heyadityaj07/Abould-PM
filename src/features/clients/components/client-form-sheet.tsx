'use client';

import * as React from 'react';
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
import { ClientFormFields, useClientForm } from '@/features/clients/components/client-form';
import { useCreateClient, useUpdateClient } from '@/features/clients/hooks/use-clients';
import type { Client, ClientFormValues } from '@/features/clients/schemas/client';

export function ClientFormSheet({
  client,
  trigger
}: {
  client?: Client;
  trigger: React.ReactElement;
}) {
  const [open, setOpen] = React.useState(false);
  const createMutation = useCreateClient();
  const updateMutation = useUpdateClient(client?.id ?? '');
  const isEdit = Boolean(client);
  const mutation = isEdit ? updateMutation : createMutation;

  const handleSubmit = async (values: ClientFormValues) => {
    await (isEdit ? updateMutation.mutateAsync(values) : createMutation.mutateAsync(values)).catch(
      () => {}
    );
    setOpen(false);
  };

  const form = useClientForm({ client, onSubmit: handleSubmit });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger} />
      <SheetContent className='flex flex-col gap-0'>
        <SheetHeader>
          <SheetTitle>{isEdit ? 'Edit client' : 'Add client'}</SheetTitle>
          <SheetDescription>
            {isEdit ? 'Update this client’s information.' : 'Create a new client record.'}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className='flex-1 px-4'>
          <ClientFormFields form={form} />
        </ScrollArea>
        <SheetFooter>
          <Button type='submit' form='client-form' disabled={mutation.isPending}>
            {mutation.isPending && <Icons.spinner className='animate-spin' />}
            {isEdit ? 'Save changes' : 'Create client'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
