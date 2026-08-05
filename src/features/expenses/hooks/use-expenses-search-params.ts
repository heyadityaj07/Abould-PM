'use client';

import { parseAsInteger, useQueryStates } from 'nuqs';
import { getSortingStateParser } from '@/lib/parsers';
import { EXPENSE_SORTABLE_COLUMNS } from '@/features/expenses/lib/sortable-columns';
import type { Expense } from '@/features/expenses/schemas/expense';

export function useExpensesSearchParams() {
  return useQueryStates({
    page: parseAsInteger.withDefault(1),
    perPage: parseAsInteger.withDefault(10),
    sort: getSortingStateParser<Expense>(EXPENSE_SORTABLE_COLUMNS).withDefault([
      { id: 'expenseDate', desc: true }
    ])
  });
}
