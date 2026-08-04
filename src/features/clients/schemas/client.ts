import * as z from 'zod';

export const clientStatuses = ['Active', 'Inactive', 'Archived'] as const;
export type ClientStatus = (typeof clientStatuses)[number];

export const clientFormSchema = z.object({
  name: z.string().min(1, 'Contact name is required'),
  companyName: z.string().min(1, 'Company name is required'),
  email: z.email('Enter a valid email address'),
  phone: z.string().optional(),
  billingAddress: z.string().optional(),
  taxId: z.string().optional(),
  preferredCurrency: z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code, e.g. USD'),
  notes: z.string().optional()
});

export type ClientFormValues = z.infer<typeof clientFormSchema>;

export interface Client extends ClientFormValues {
  id: string;
  status: ClientStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
  archivedAt?: string;
  archivedBy?: string;
}
