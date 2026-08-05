import * as z from 'zod';

export const expenseStatuses = ['Recorded', 'Verified', 'Archived'] as const;
export type ExpenseStatus = (typeof expenseStatuses)[number];

export const expenseFormSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  projectId: z.string().optional(),
  expenseCategoryId: z.string().min(1, 'Category is required'),
  originalCurrency: z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code, e.g. USD'),
  originalAmount: z.number({ message: 'Amount is required' }).positive('Amount must be positive'),
  exchangeRate: z
    .number({ message: 'Exchange rate is required' })
    .positive('Exchange rate must be positive'),
  recipient: z.string().optional(),
  expenseDate: z.string().min(1, 'Expense date is required'),
  notes: z.string().optional()
});

export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

export interface Expense extends ExpenseFormValues {
  id: string;
  clientName: string;
  convertedAmount: number;
  status: ExpenseStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
  archivedAt?: string;
  archivedBy?: string;
}
