import {
  createExpenseCategory,
  getExpenseCategories,
  setExpenseCategoryActive,
  updateExpenseCategory
} from '@/repositories/expense-categories';
import {
  createRevenueSource,
  getRevenueSources,
  setRevenueSourceActive,
  updateRevenueSource
} from '@/repositories/revenue-sources';
import type { ExpenseCategoryFormValues } from '@/features/settings/schemas/expense-category';
import type { RevenueSourceFormValues } from '@/features/settings/schemas/revenue-source';

export const settingsService = {
  expenseCategories: {
    list: getExpenseCategories,
    create: (data: ExpenseCategoryFormValues) => createExpenseCategory(data),
    update: (id: string, data: ExpenseCategoryFormValues) => updateExpenseCategory(id, data),
    setActive: (id: string, isActive: boolean) => setExpenseCategoryActive(id, isActive)
  },
  revenueSources: {
    list: getRevenueSources,
    create: (data: RevenueSourceFormValues) => createRevenueSource(data),
    update: (id: string, data: RevenueSourceFormValues) => updateRevenueSource(id, data),
    setActive: (id: string, isActive: boolean) => setRevenueSourceActive(id, isActive)
  }
};
