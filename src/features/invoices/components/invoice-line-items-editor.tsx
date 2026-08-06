'use client';

import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { InvoiceItemFormValues } from '@/features/invoices/schemas/invoice';

const emptyItem: InvoiceItemFormValues = {
  description: '',
  quantity: 1,
  unitRate: 0,
  taxRate: 0
};

export function InvoiceLineItemsEditor({
  items,
  onChange
}: {
  items: InvoiceItemFormValues[];
  onChange: (items: InvoiceItemFormValues[]) => void;
}) {
  const updateItem = (index: number, patch: Partial<InvoiceItemFormValues>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const addItem = () => {
    onChange([...items, { ...emptyItem }]);
  };

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitRate, 0);
  const taxTotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unitRate * (item.taxRate / 100),
    0
  );

  return (
    <div className='space-y-3'>
      <div className='flex items-center justify-between'>
        <Label>Line items</Label>
        <Button type='button' variant='outline' size='sm' onClick={addItem}>
          <Icons.add className='mr-2 size-4' />
          Add item
        </Button>
      </div>
      <div className='space-y-3'>
        {items.length === 0 && (
          <p className='text-sm text-muted-foreground'>No line items yet — add at least one.</p>
        )}
        {items.map((item, index) => (
          <div key={index} className='space-y-2 rounded-lg border p-3'>
            <div className='flex items-start gap-2'>
              <Input
                placeholder='Description'
                value={item.description}
                onChange={(e) => updateItem(index, { description: e.target.value })}
                className='flex-1'
              />
              <Button
                type='button'
                variant='ghost'
                size='icon-sm'
                onClick={() => removeItem(index)}
              >
                <Icons.trash className='size-4' />
                <span className='sr-only'>Remove item</span>
              </Button>
            </div>
            <div className='grid grid-cols-3 gap-2'>
              <div className='space-y-1'>
                <Label className='text-xs text-muted-foreground'>Qty</Label>
                <Input
                  type='number'
                  value={item.quantity}
                  onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                />
              </div>
              <div className='space-y-1'>
                <Label className='text-xs text-muted-foreground'>Rate</Label>
                <Input
                  type='number'
                  value={item.unitRate}
                  onChange={(e) => updateItem(index, { unitRate: Number(e.target.value) })}
                />
              </div>
              <div className='space-y-1'>
                <Label className='text-xs text-muted-foreground'>Tax %</Label>
                <Input
                  type='number'
                  value={item.taxRate}
                  onChange={(e) => updateItem(index, { taxRate: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      {items.length > 0 && (
        <div className='space-y-1 rounded-lg border p-3 text-sm'>
          <div className='flex justify-between'>
            <span className='text-muted-foreground'>Subtotal</span>
            <span>{subtotal.toFixed(2)}</span>
          </div>
          <div className='flex justify-between'>
            <span className='text-muted-foreground'>Tax</span>
            <span>{taxTotal.toFixed(2)}</span>
          </div>
          <div className='flex justify-between font-medium'>
            <span>Total</span>
            <span>{(subtotal + taxTotal).toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
