import { getClientOptions } from '@/repositories/clients';
import { getAllProjects } from '@/repositories/projects';
import { getAllInvoices } from '@/repositories/invoices';
import { getReportSummary, type ReportSummary } from '@/features/reports/services/report-service';

export interface DashboardSummary extends ReportSummary {
  activeClientsCount: number;
  activeProjectsCount: number;
  outstandingInvoicesCount: number;
}

const OUTSTANDING_INVOICE_STATUSES = new Set(['Draft', 'Generated', 'Sent']);

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [clientOptions, projects, invoices, report] = await Promise.all([
    getClientOptions(),
    getAllProjects(),
    getAllInvoices(),
    getReportSummary()
  ]);

  const activeProjectsCount = projects.filter((project) => project.status !== 'Archived').length;
  const outstandingInvoicesCount = invoices.filter((invoice) =>
    OUTSTANDING_INVOICE_STATUSES.has(invoice.status)
  ).length;

  return {
    ...report,
    activeClientsCount: clientOptions.length,
    activeProjectsCount,
    outstandingInvoicesCount
  };
}
