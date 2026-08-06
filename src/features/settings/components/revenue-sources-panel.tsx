'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { Switch } from '@/components/ui/switch';
import { RevenueSourceFormDialog } from '@/features/settings/components/revenue-source-form-dialog';
import {
  useRevenueSourcesQuery,
  useSetRevenueSourceActive
} from '@/features/settings/hooks/use-settings';

export function RevenueSourcesPanel() {
  const { data: sources, isLoading } = useRevenueSourcesQuery();
  const setActiveMutation = useSetRevenueSourceActive();

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <p className='text-sm text-muted-foreground'>
          Sources available in the Income form's revenue source dropdown.
        </p>
        <RevenueSourceFormDialog
          trigger={
            <Button size='sm'>
              <Icons.add className='mr-2 size-4' />
              Add revenue source
            </Button>
          }
        />
      </div>
      <div className='divide-y rounded-lg border'>
        {isLoading && <div className='p-4 text-sm text-muted-foreground'>Loading...</div>}
        {!isLoading && sources?.length === 0 && (
          <div className='p-4 text-sm text-muted-foreground'>No revenue sources yet.</div>
        )}
        {sources?.map((source) => (
          <div key={source.id} className='flex items-center justify-between gap-4 p-4'>
            <div className='flex min-w-0 flex-1 flex-col gap-1'>
              <div className='flex items-center gap-2'>
                <span className='truncate font-medium'>{source.name}</span>
                {!source.isActive && <Badge variant='secondary'>Inactive</Badge>}
              </div>
              {source.description && (
                <span className='truncate text-sm text-muted-foreground'>{source.description}</span>
              )}
            </div>
            <div className='flex shrink-0 items-center gap-2'>
              <Switch
                checked={source.isActive}
                onCheckedChange={(checked) =>
                  setActiveMutation.mutate({ id: source.id, isActive: checked })
                }
              />
              <RevenueSourceFormDialog
                source={source}
                trigger={
                  <Button variant='ghost' size='icon-sm'>
                    <Icons.edit className='size-4' />
                    <span className='sr-only'>Edit revenue source</span>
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
