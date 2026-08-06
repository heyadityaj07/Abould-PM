import * as z from 'zod';

export const invoiceStatuses = [
  'Draft',
  'Generated',
  'Sent',
  'Paid',
  'Cancelled',
  'Archived'
] as const;
export type InvoiceStatus = (typeof invoiceStatuses)[number];

export const invoiceItemFormSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.number().positive('Quantity must be positive'),
  unitRate: z.number().positive('Rate must be positive'),
  taxRate: z.number().min(0, 'Tax rate cannot be negative').max(100, 'Tax rate cannot exceed 100')
});

export type InvoiceItemFormValues = z.infer<typeof invoiceItemFormSchema>;

export interface InvoiceItem extends InvoiceItemFormValues {
  id: string;
  invoiceId: string;
  subtotal: number;
}

export const invoiceFormSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  projectId: z.string().optional(),
  currency: z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code, e.g. USD'),
  issueDate: z.string().min(1, 'Issue date is required'),
  dueDate: z.string().optional(),
  notes: z.string().optional()
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

export interface Invoice extends InvoiceFormValues {
  id: string;
  invoiceNumber: string;
  clientName: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  pdfGeneratedAt?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
}
