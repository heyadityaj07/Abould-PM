import { archiveExpense, createExpense, getExpense, getExpenses } from '@/repositories/expenses';
import { getExpenseCategoryOptions } from '@/repositories/expense-categories';
import type { ExpenseFormValues } from '@/features/expenses/schemas/expense';
import type { ExpensesSearchParams } from '@/features/expenses/lib/search-params';

export const expenseService = {
  list: (params: ExpensesSearchParams) => getExpenses(params),
  get: getExpense,
  categoryOptions: getExpenseCategoryOptions,
  create: (data: ExpenseFormValues) => createExpense(data),
  archive: (id: string) => archiveExpense(id)
};
