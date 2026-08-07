import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Invoice, InvoiceItem } from '@/features/invoices/schemas/invoice';
import type { Client } from '@/features/clients/schemas/client';
import { formatCurrency } from '@/lib/format';

interface JsPdfWithAutoTable extends jsPDF {
  lastAutoTable: { finalY: number };
}

// PDF generation SHOULD be a Cloud Function per AGENTS.md Section 7
// ("Generate Invoice PDF"). Rendered client-side here as a temporary
// workaround (no Cloud Functions available yet, and Storage upload would
// need one too) — see project_no_billing_workaround memory. The file is
// downloaded directly to the browser rather than stored in Cloud Storage.
export function generateInvoicePdf(invoice: Invoice, items: InvoiceItem[], client: Client): void {
  const doc = new jsPDF() as JsPdfWithAutoTable;

  doc.setFontSize(18);
  doc.text('Invoice', 14, 20);

  doc.setFontSize(10);
  doc.text(`Invoice #: ${invoice.invoiceNumber}`, 14, 30);
  doc.text(`Issue date: ${invoice.issueDate}`, 14, 36);
  if (invoice.dueDate) doc.text(`Due date: ${invoice.dueDate}`, 14, 42);

  doc.text('Bill to:', 140, 30);
  doc.text(client.companyName, 140, 36);
  if (client.billingAddress) doc.text(client.billingAddress, 140, 42);
  doc.text(client.email, 140, 48);

  autoTable(doc, {
    startY: 60,
    head: [['Description', 'Qty', 'Rate', 'Tax %', 'Subtotal']],
    body: items.map((item) => [
      item.description,
      String(item.quantity),
      item.unitRate.toFixed(2),
      `${item.taxRate}%`,
      item.subtotal.toFixed(2)
    ])
  });

  const finalY = doc.lastAutoTable.finalY + 10;
  doc.text(`Subtotal: ${formatCurrency(invoice.subtotal, invoice.currency)}`, 140, finalY);
  doc.text(`Tax: ${formatCurrency(invoice.taxAmount, invoice.currency)}`, 140, finalY + 6);
  doc.setFontSize(12);
  doc.text(`Total: ${formatCurrency(invoice.totalAmount, invoice.currency)}`, 140, finalY + 14);

  doc.save(`${invoice.invoiceNumber}.pdf`);
}
