import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { settingsService } from '@/features/settings/services/settings-service';
import type { ExpenseCategoryFormValues } from '@/features/settings/schemas/expense-category';
import type { RevenueSourceFormValues } from '@/features/settings/schemas/revenue-source';

export const settingsKeys = {
  all: ['settings'] as const,
  expenseCategories: () => [...settingsKeys.all, 'expense-categories'] as const,
  revenueSources: () => [...settingsKeys.all, 'revenue-sources'] as const
};

export function useExpenseCategoriesQuery() {
  return useQuery({
    queryKey: settingsKeys.expenseCategories(),
    queryFn: settingsService.expenseCategories.list
  });
}

export function useCreateExpenseCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ExpenseCategoryFormValues) => settingsService.expenseCategories.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.expenseCategories() });
      toast.success('Category added.');
    },
    onError: () => toast.error('Unable to add category.')
  });
}

export function useUpdateExpenseCategory(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ExpenseCategoryFormValues) =>
      settingsService.expenseCategories.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.expenseCategories() });
      toast.success('Category updated.');
    },
    onError: () => toast.error('Unable to update category.')
  });
}

export function useSetExpenseCategoryActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      settingsService.expenseCategories.setActive(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.expenseCategories() });
      toast.success('Category updated.');
    },
    onError: () => toast.error('Unable to update category.')
  });
}

export function useRevenueSourcesQuery() {
  return useQuery({
    queryKey: settingsKeys.revenueSources(),
    queryFn: settingsService.revenueSources.list
  });
}

export function useCreateRevenueSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RevenueSourceFormValues) => settingsService.revenueSources.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.revenueSources() });
      toast.success('Revenue source added.');
    },
    onError: () => toast.error('Unable to add revenue source.')
  });
}

export function useUpdateRevenueSource(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: RevenueSourceFormValues) => settingsService.revenueSources.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.revenueSources() });
      toast.success('Revenue source updated.');
    },
    onError: () => toast.error('Unable to update revenue source.')
  });
}

export function useSetRevenueSourceActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      settingsService.revenueSources.setActive(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.revenueSources() });
      toast.success('Revenue source updated.');
    },
    onError: () => toast.error('Unable to update revenue source.')
  });
}
