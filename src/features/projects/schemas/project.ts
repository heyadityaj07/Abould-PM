import * as z from 'zod';

export const projectStatuses = [
  'Draft',
  'Active',
  'On Hold',
  'Completed',
  'Cancelled',
  'Archived'
] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

export const projectFormSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  currency: z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code, e.g. USD'),
  notes: z.string().optional()
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export const projectStatusUpdateSchema = z.object({
  status: z.enum(projectStatuses)
});

export interface Project extends ProjectFormValues {
  id: string;
  clientName: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
  archivedAt?: string;
  archivedBy?: string;
}
