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
import { IncomeFormFields, useIncomeForm } from '@/features/income/components/income-form';
import { useCreateIncome } from '@/features/income/hooks/use-income';
import type { IncomeFormValues } from '@/features/income/schemas/income';

export function IncomeFormSheet({ trigger }: { trigger: React.ReactElement }) {
  const [open, setOpen] = React.useState(false);
  const createMutation = useCreateIncome();

  const handleSubmit = async (values: IncomeFormValues) => {
    await createMutation.mutateAsync(values).catch(() => {});
    setOpen(false);
  };

  const form = useIncomeForm({ onSubmit: handleSubmit });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger} />
      <SheetContent className='flex flex-col gap-0'>
        <SheetHeader>
          <SheetTitle>Record income</SheetTitle>
          <SheetDescription>
            Record a new income entry. Once saved, it can be archived but not edited.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className='flex-1 px-4'>
          <IncomeFormFields form={form} />
        </ScrollArea>
        <SheetFooter>
          <Button type='submit' form='income-form' disabled={createMutation.isPending}>
            {createMutation.isPending && <Icons.spinner className='animate-spin' />}
            Record income
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
