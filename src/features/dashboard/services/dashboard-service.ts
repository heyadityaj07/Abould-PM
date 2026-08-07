import { getClientOptions } from '@/repositories/clients';
import { getAllProjects } from '@/repositories/projects';
import { getAllInvoices } from '@/repositories/invoices';
import { getAllExpenses } from '@/repositories/expenses';
import { getExpenseCategories } from '@/repositories/expense-categories';
import { getReportSummary, type ReportSummary } from '@/features/reports/services/report-service';

export interface CategoryBreakdown {
  category: string;
  amount: number;
}

export interface DashboardSummary extends ReportSummary {
  activeClientsCount: number;
  activeProjectsCount: number;
  outstandingInvoicesCount: number;
  expenseByCategory: CategoryBreakdown[];
}

const OUTSTANDING_INVOICE_STATUSES = new Set(['Draft', 'Generated', 'Sent']);

async function getExpenseByCategory(): Promise<CategoryBreakdown[]> {
  const [expenses, categories] = await Promise.all([getAllExpenses(), getExpenseCategories()]);
  const nameById = new Map(categories.map((category) => [category.id, category.name]));

  const totals = new Map<string, number>();
  for (const expense of expenses) {
    if (expense.status === 'Archived') continue;
    const name = nameById.get(expense.expenseCategoryId) ?? 'Uncategorized';
    totals.set(name, (totals.get(name) ?? 0) + expense.convertedAmount);
  }

  return Array.from(totals.entries())
    .map(([category, amount]) => ({ category, amount }))
    .toSorted((a, b) => b.amount - a.amount);
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [clientOptions, projects, invoices, report, expenseByCategory] = await Promise.all([
    getClientOptions(),
    getAllProjects(),
    getAllInvoices(),
    getReportSummary(),
    getExpenseByCategory()
  ]);

  const activeProjectsCount = projects.filter((project) => project.status !== 'Archived').length;
  const outstandingInvoicesCount = invoices.filter((invoice) =>
    OUTSTANDING_INVOICE_STATUSES.has(invoice.status)
  ).length;

  return {
    ...report,
    activeClientsCount: clientOptions.length,
    activeProjectsCount,
    outstandingInvoicesCount,
    expenseByCategory
  };
}
