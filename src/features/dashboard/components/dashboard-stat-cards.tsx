'use client';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons, type Icon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { useDashboardSummaryQuery } from '@/features/dashboard/hooks/use-dashboard';

function StatCard({
  label,
  value,
  icon: IconComponent,
  tone
}: {
  label: string;
  value: string;
  icon: Icon;
  tone: 'blue' | 'violet' | 'amber' | 'green';
}) {
  const toneClasses: Record<typeof tone, string> = {
    blue: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    violet: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    green: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
  };

  return (
    <Card>
      <CardHeader className='flex-row items-center gap-3 space-y-0'>
        <div
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-lg',
            toneClasses[tone]
          )}
        >
          <IconComponent className='size-5' />
        </div>
        <div className='flex flex-col gap-1'>
          <CardDescription>{label}</CardDescription>
          <CardTitle className='text-2xl'>{value}</CardTitle>
        </div>
      </CardHeader>
    </Card>
  );
}

export function DashboardStatCards() {
  const { data } = useDashboardSummaryQuery();

  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      <StatCard
        label='Active clients'
        value={String(data.activeClientsCount)}
        icon={Icons.teams}
        tone='blue'
      />
      <StatCard
        label='Active projects'
        value={String(data.activeProjectsCount)}
        icon={Icons.workspace}
        tone='violet'
      />
      <StatCard
        label='Outstanding invoices'
        value={String(data.outstandingInvoicesCount)}
        icon={Icons.fileTypeXls}
        tone='amber'
      />
      <StatCard
        label='Net profit'
        value={formatCurrency(data.netProfit)}
        icon={Icons.trendingUp}
        tone='green'
      />
    </div>
  );
}
