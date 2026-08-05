'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
import { ProjectFormFields, useProjectForm } from '@/features/projects/components/project-form';
import { useCreateProject, useUpdateProject } from '@/features/projects/hooks/use-projects';
import type { Project, ProjectFormValues } from '@/features/projects/schemas/project';

export function ProjectFormSheet({
  project,
  trigger
}: {
  project?: Project;
  trigger: React.ReactElement;
}) {
  const [open, setOpen] = React.useState(false);
  const createMutation = useCreateProject();
  const updateMutation = useUpdateProject(project?.id ?? '');
  const isEdit = Boolean(project);
  const mutation = isEdit ? updateMutation : createMutation;

  const handleSubmit = async (values: ProjectFormValues) => {
    await (isEdit ? updateMutation.mutateAsync(values) : createMutation.mutateAsync(values)).catch(
      () => {}
    );
    setOpen(false);
  };

  const form = useProjectForm({ project, onSubmit: handleSubmit });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger} />
      <SheetContent className='flex flex-col gap-0'>
        <SheetHeader>
          <SheetTitle>{isEdit ? 'Edit project' : 'Add project'}</SheetTitle>
          <SheetDescription>
            {isEdit ? 'Update this project’s information.' : 'Create a new project.'}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className='flex-1 px-4'>
          <ProjectFormFields form={form} />
        </ScrollArea>
        <SheetFooter>
          <Button type='submit' form='project-form' disabled={mutation.isPending}>
            {mutation.isPending && <Icons.spinner className='animate-spin' />}
            {isEdit ? 'Save changes' : 'Create project'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
