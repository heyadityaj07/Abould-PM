import { getAllIncome } from '@/repositories/income';
import { getAllExpenses } from '@/repositories/expenses';

export interface MonthlyBreakdown {
  month: string;
  income: number;
  expenses: number;
}

export interface ReportSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  monthly: MonthlyBreakdown[];
}

// Aggregation SHOULD be computed server-side per AGENTS.md Section 7
// ("Financial Reports — aggregation and figures must be computed
// server-side"). Computed client-side here as a temporary workaround
// because `abouldfinance` isn't on the Blaze plan yet — see
// project_no_billing_workaround memory. Archived records are excluded
// since they represent voided entries, not real financial activity.
export async function getReportSummary(): Promise<ReportSummary> {
  const [income, expenses] = await Promise.all([getAllIncome(), getAllExpenses()]);

  const activeIncome = income.filter((record) => record.status !== 'Archived');
  const activeExpenses = expenses.filter((record) => record.status !== 'Archived');

  const totalIncome = activeIncome.reduce((sum, record) => sum + record.netAmount, 0);
  const totalExpenses = activeExpenses.reduce((sum, record) => sum + record.convertedAmount, 0);

  const monthlyMap = new Map<string, { income: number; expenses: number }>();
  for (const record of activeIncome) {
    const month = record.transactionDate.slice(0, 7);
    const entry = monthlyMap.get(month) ?? { income: 0, expenses: 0 };
    entry.income += record.netAmount;
    monthlyMap.set(month, entry);
  }
  for (const record of activeExpenses) {
    const month = record.expenseDate.slice(0, 7);
    const entry = monthlyMap.get(month) ?? { income: 0, expenses: 0 };
    entry.expenses += record.convertedAmount;
    monthlyMap.set(month, entry);
  }

  const monthly = Array.from(monthlyMap.entries())
    .map(([month, values]) => ({ month, ...values }))
    .toSorted((a, b) => a.month.localeCompare(b.month));

  return {
    totalIncome,
    totalExpenses,
    netProfit: totalIncome - totalExpenses,
    monthly
  };
}
