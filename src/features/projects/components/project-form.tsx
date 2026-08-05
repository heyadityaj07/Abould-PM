'use client';

import { useAppForm, useFormFields } from '@/components/ui/tanstack-form';
import { useClientOptions } from '@/features/clients/hooks/use-clients';
import {
  projectFormSchema,
  type Project,
  type ProjectFormValues
} from '@/features/projects/schemas/project';

const emptyValues: ProjectFormValues = {
  clientId: '',
  name: '',
  description: '',
  startDate: '',
  endDate: '',
  currency: '',
  notes: ''
};

export function useProjectForm({
  project,
  onSubmit
}: {
  project?: Project;
  onSubmit: (values: ProjectFormValues) => void | Promise<void>;
}) {
  return useAppForm({
    defaultValues: (project ?? emptyValues) as ProjectFormValues,
    validators: { onSubmit: projectFormSchema },
    onSubmit: async ({ value }) => {
      await onSubmit(value);
    }
  });
}

export function ProjectFormFields({ form }: { form: ReturnType<typeof useProjectForm> }) {
  const { FormTextField, FormSelectField, FormTextareaField } = useFormFields<ProjectFormValues>();
  const { data: clientOptions } = useClientOptions();

  return (
    <form.AppForm>
      <form.Form id='project-form' className='space-y-4 p-0 md:p-0'>
        <FormSelectField
          name='clientId'
          label='Client'
          required
          placeholder='Select a client'
          options={(clientOptions ?? []).map((client) => ({
            value: client.id,
            label: client.companyName
          }))}
        />
        <FormTextField name='name' label='Project name' required />
        <FormTextField name='currency' label='Currency' placeholder='USD' required />
        <FormTextField name='startDate' label='Start date' type='date' />
        <FormTextField name='endDate' label='End date' type='date' />
        <FormTextareaField name='description' label='Description' />
        <FormTextareaField name='notes' label='Internal notes' />
      </form.Form>
    </form.AppForm>
  );
}
