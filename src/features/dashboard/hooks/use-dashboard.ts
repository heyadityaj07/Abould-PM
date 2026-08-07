import { useSuspenseQuery } from '@tanstack/react-query';
import { getDashboardSummary } from '@/features/dashboard/services/dashboard-service';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: () => [...dashboardKeys.all, 'summary'] as const
};

export function useDashboardSummaryQuery() {
  return useSuspenseQuery({
    queryKey: dashboardKeys.summary(),
    queryFn: getDashboardSummary
  });
}
