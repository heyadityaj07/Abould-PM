import { parseAsInteger } from 'nuqs/server';
import { getSortingStateParser } from '@/lib/parsers';
import { INCOME_SORTABLE_COLUMNS } from '@/features/income/lib/sortable-columns';
import type { Income } from '@/features/income/schemas/income';

export const incomeSearchParamsShape = {
  page: parseAsInteger.withDefault(1),
  perPage: parseAsInteger.withDefault(10),
  sort: getSortingStateParser<Income>(INCOME_SORTABLE_COLUMNS).withDefault([
    { id: 'transactionDate', desc: true }
  ])
};

export interface IncomeSearchParams {
  page: number;
  perPage: number;
  sort: { id: string; desc: boolean }[];
}
