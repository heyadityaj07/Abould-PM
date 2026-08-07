import * as z from 'zod';

export const expenseCategoryFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  requiresRecipient: z.boolean()
});

export type ExpenseCategoryFormValues = z.infer<typeof expenseCategoryFormSchema>;

export interface ExpenseCategory extends ExpenseCategoryFormValues {
  id: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
}
