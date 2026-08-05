'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { DataTableColumnHeader } from '@/components/ui/table/data-table-column-header';
import { ProjectFormSheet } from '@/features/projects/components/project-form-sheet';
import { useArchiveProject, useUpdateProjectStatus } from '@/features/projects/hooks/use-projects';
import {
  projectStatuses,
  type Project,
  type ProjectStatus
} from '@/features/projects/schemas/project';

const statusVariant: Record<ProjectStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  Draft: 'outline',
  Active: 'default',
  'On Hold': 'secondary',
  Completed: 'secondary',
  Cancelled: 'destructive',
  Archived: 'outline'
};

const assignableStatuses = projectStatuses.filter((status) => status !== 'Archived');

function ProjectRowActions({ project }: { project: Project }) {
  const updateStatusMutation = useUpdateProjectStatus(project.id);
  const archiveMutation = useArchiveProject();
  const isArchived = project.status === 'Archived';

  return (
    <div className='flex justify-end gap-2'>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant='ghost' size='icon-sm' disabled={isArchived} />}
        >
          <Icons.ellipsis className='size-4' />
          <span className='sr-only'>Change status</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          {assignableStatuses.map((status) => (
            <DropdownMenuItem
              key={status}
              disabled={status === project.status || updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate(status)}
            >
              {status}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <ProjectFormSheet
        project={project}
        trigger={
          <Button variant='ghost' size='icon-sm'>
            <Icons.edit className='size-4' />
            <span className='sr-only'>Edit project</span>
          </Button>
        }
      />
      <Button
        variant='ghost'
        size='icon-sm'
        disabled={isArchived || archiveMutation.isPending}
        onClick={() => archiveMutation.mutate(project.id)}
      >
        <Icons.trash className='size-4' />
        <span className='sr-only'>Archive project</span>
      </Button>
    </div>
  );
}

export const projectColumns: ColumnDef<Project>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Project' />
  },
  {
    accessorKey: 'clientName',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Client' />
  },
  {
    accessorKey: 'currency',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Currency' />
  },
  {
    accessorKey: 'status',
    header: ({ column }) => <DataTableColumnHeader column={column} title='Status' />,
    cell: ({ row }) => {
      const status = row.original.status;
      return <Badge variant={statusVariant[status]}>{status}</Badge>;
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => <ProjectRowActions project={row.original} />
  }
];
