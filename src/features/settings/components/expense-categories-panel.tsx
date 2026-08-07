'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Switch } from '@/components/ui/switch';
import { ExpenseCategoryFormDialog } from '@/features/settings/components/expense-category-form-dialog';
import {
  useExpenseCategoriesQuery,
  useSetExpenseCategoryActive
} from '@/features/settings/hooks/use-settings';

export function ExpenseCategoriesPanel() {
  const { data: categories, isLoading } = useExpenseCategoriesQuery();
  const setActiveMutation = useSetExpenseCategoryActive();

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <p className='text-sm text-muted-foreground'>
          Categories available in the Expense form's category dropdown.
        </p>
        <ExpenseCategoryFormDialog
          trigger={
            <Button size='sm'>
              <Icons.add className='mr-2 size-4' />
              Add category
            </Button>
          }
        />
      </div>
      <div className='divide-y rounded-lg border'>
        {isLoading && <div className='p-4 text-sm text-muted-foreground'>Loading...</div>}
        {!isLoading && categories?.length === 0 && (
          <div className='p-4 text-sm text-muted-foreground'>No categories yet.</div>
        )}
        {categories?.map((category) => (
          <div key={category.id} className='flex items-center justify-between gap-4 p-4'>
            <div className='flex min-w-0 flex-1 flex-col gap-1'>
              <div className='flex items-center gap-2'>
                <span className='truncate font-medium'>{category.name}</span>
                {category.requiresRecipient && <Badge variant='outline'>Requires recipient</Badge>}
                {!category.isActive && <Badge variant='secondary'>Inactive</Badge>}
              </div>
              {category.description && (
                <span className='truncate text-sm text-muted-foreground'>
                  {category.description}
                </span>
              )}
            </div>
            <div className='flex shrink-0 items-center gap-2'>
              <Switch
                checked={category.isActive}
                onCheckedChange={(checked) =>
                  setActiveMutation.mutate({ id: category.id, isActive: checked })
                }
              />
              <ExpenseCategoryFormDialog
                category={category}
                trigger={
                  <Button variant='ghost' size='icon-sm'>
                    <Icons.edit className='size-4' />
                    <span className='sr-only'>Edit category</span>
                  </Button>
                }
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
