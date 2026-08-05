import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { incomeService } from '@/features/income/services/income-service';
import type { IncomeFormValues } from '@/features/income/schemas/income';
import type { IncomeSearchParams } from '@/features/income/lib/search-params';

export const incomeKeys = {
  all: ['income'] as const,
  lists: () => [...incomeKeys.all, 'list'] as const,
  list: (params: IncomeSearchParams) => [...incomeKeys.lists(), params] as const,
  sourceOptions: () => [...incomeKeys.all, 'source-options'] as const,
  detail: (id: string) => [...incomeKeys.all, 'detail', id] as const
};

export function useIncomeQuery(params: IncomeSearchParams) {
  return useSuspenseQuery({
    queryKey: incomeKeys.list(params),
    queryFn: () => incomeService.list(params)
  });
}

export function useRevenueSourceOptions() {
  return useQuery({
    queryKey: incomeKeys.sourceOptions(),
    queryFn: incomeService.sourceOptions
  });
}

export function useCreateIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IncomeFormValues) => incomeService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incomeKeys.lists() });
      toast.success('Income recorded.');
    },
    onError: () => toast.error('Unable to record income.')
  });
}

export function useArchiveIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => incomeService.archive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incomeKeys.lists() });
      toast.success('Income archived.');
    },
    onError: () => toast.error('Unable to archive income.')
  });
}
