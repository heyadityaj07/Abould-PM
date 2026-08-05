import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { expenseService } from '@/features/expenses/services/expense-service';
import type { ExpenseFormValues } from '@/features/expenses/schemas/expense';
import type { ExpensesSearchParams } from '@/features/expenses/lib/search-params';

export const expenseKeys = {
  all: ['expenses'] as const,
  lists: () => [...expenseKeys.all, 'list'] as const,
  list: (params: ExpensesSearchParams) => [...expenseKeys.lists(), params] as const,
  categoryOptions: () => [...expenseKeys.all, 'category-options'] as const,
  detail: (id: string) => [...expenseKeys.all, 'detail', id] as const
};

export function useExpensesQuery(params: ExpensesSearchParams) {
  return useSuspenseQuery({
    queryKey: expenseKeys.list(params),
    queryFn: () => expenseService.list(params)
  });
}

export function useExpenseCategoryOptions() {
  return useQuery({
    queryKey: expenseKeys.categoryOptions(),
    queryFn: expenseService.categoryOptions
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ExpenseFormValues) => expenseService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.lists() });
      toast.success('Expense recorded.');
    },
    onError: () => toast.error('Unable to record expense.')
  });
}

export function useArchiveExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => expenseService.archive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expenseKeys.lists() });
      toast.success('Expense archived.');
    },
    onError: () => toast.error('Unable to archive expense.')
  });
}
