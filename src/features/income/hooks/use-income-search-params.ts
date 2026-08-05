'use client';

import { parseAsInteger, useQueryStates } from 'nuqs';
import { getSortingStateParser } from '@/lib/parsers';
import { INCOME_SORTABLE_COLUMNS } from '@/features/income/lib/sortable-columns';
import type { Income } from '@/features/income/schemas/income';

export function useIncomeSearchParams() {
  return useQueryStates({
    page: parseAsInteger.withDefault(1),
    perPage: parseAsInteger.withDefault(10),
    sort: getSortingStateParser<Income>(INCOME_SORTABLE_COLUMNS).withDefault([
      { id: 'transactionDate', desc: true }
    ])
  });
}
