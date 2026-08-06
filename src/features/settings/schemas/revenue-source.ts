import * as z from 'zod';

export const revenueSourceFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional()
});

export type RevenueSourceFormValues = z.infer<typeof revenueSourceFormSchema>;

export interface RevenueSource extends RevenueSourceFormValues {
  id: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
}
