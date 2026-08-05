import * as z from 'zod';

export const incomeStatuses = ['Recorded', 'Verified', 'Archived'] as const;
export type IncomeStatus = (typeof incomeStatuses)[number];

export const incomeFormSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  projectId: z.string().optional(),
  revenueSourceId: z.string().min(1, 'Revenue source is required'),
  originalCurrency: z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code, e.g. USD'),
  originalAmount: z.number({ message: 'Amount is required' }).positive('Amount must be positive'),
  exchangeRate: z
    .number({ message: 'Exchange rate is required' })
    .positive('Exchange rate must be positive'),
  taxRate: z
    .number({ message: 'Tax rate is required' })
    .min(0, 'Tax rate cannot be negative')
    .max(100, 'Tax rate cannot exceed 100'),
  transactionDate: z.string().min(1, 'Transaction date is required'),
  notes: z.string().optional()
});

export type IncomeFormValues = z.infer<typeof incomeFormSchema>;

export interface Income extends IncomeFormValues {
  id: string;
  clientName: string;
  convertedCurrency: string;
  convertedAmount: number;
  taxAmount: number;
  grossAmount: number;
  netAmount: number;
  status: IncomeStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
  archivedAt?: string;
  archivedBy?: string;
}
