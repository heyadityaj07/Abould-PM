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
import { ExpenseFormFields, useExpenseForm } from '@/features/expenses/components/expense-form';
import { useCreateExpense } from '@/features/expenses/hooks/use-expenses';
import type { ExpenseFormValues } from '@/features/expenses/schemas/expense';

export function ExpenseFormSheet({ trigger }: { trigger: React.ReactElement }) {
  const [open, setOpen] = React.useState(false);
  const createMutation = useCreateExpense();

  const handleSubmit = async (values: ExpenseFormValues) => {
    await createMutation.mutateAsync(values).catch(() => {});
    setOpen(false);
  };

  const form = useExpenseForm({ onSubmit: handleSubmit });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger} />
      <SheetContent className='flex flex-col gap-0'>
        <SheetHeader>
          <SheetTitle>Record expense</SheetTitle>
          <SheetDescription>
            Record a new expense. Once saved, it can be archived but not edited.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className='flex-1 px-4'>
          <ExpenseFormFields form={form} />
        </ScrollArea>
        <SheetFooter>
          <Button type='submit' form='expense-form' disabled={createMutation.isPending}>
            {createMutation.isPending && <Icons.spinner className='animate-spin' />}
            Record expense
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
