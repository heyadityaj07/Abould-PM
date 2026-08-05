import { archiveIncome, createIncome, getIncome, getIncomeList } from '@/repositories/income';
import { getRevenueSourceOptions } from '@/repositories/revenue-sources';
import type { IncomeFormValues } from '@/features/income/schemas/income';
import type { IncomeSearchParams } from '@/features/income/lib/search-params';

export const incomeService = {
  list: (params: IncomeSearchParams) => getIncomeList(params),
  get: getIncome,
  sourceOptions: getRevenueSourceOptions,
  create: (data: IncomeFormValues) => createIncome(data),
  archive: (id: string) => archiveIncome(id)
};
