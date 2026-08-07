import { useSuspenseQuery } from '@tanstack/react-query';
import { getReportSummary } from '@/features/reports/services/report-service';

export const reportKeys = {
  all: ['reports'] as const,
  summary: () => [...reportKeys.all, 'summary'] as const
};

export function useReportSummaryQuery() {
  return useSuspenseQuery({
    queryKey: reportKeys.summary(),
    queryFn: getReportSummary
  });
}
