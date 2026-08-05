import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { projectService } from '@/features/projects/services/project-service';
import type { ProjectFormValues, ProjectStatus } from '@/features/projects/schemas/project';
import type { ProjectsSearchParams } from '@/features/projects/lib/search-params';

export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (params: ProjectsSearchParams) => [...projectKeys.lists(), params] as const,
  options: (clientId: string) => [...projectKeys.all, 'options', clientId] as const,
  detail: (id: string) => [...projectKeys.all, 'detail', id] as const
};

export function useProjectsQuery(params: ProjectsSearchParams) {
  return useSuspenseQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => projectService.list(params)
  });
}

// Used to populate a Project picker scoped to a Client (e.g. on Expense
// and Income forms). Disabled until a client is actually selected.
export function useProjectOptions(clientId: string) {
  return useQuery({
    queryKey: projectKeys.options(clientId),
    queryFn: () => projectService.options(clientId),
    enabled: Boolean(clientId)
  });
}

export function useProjectQuery(id: string) {
  return useSuspenseQuery({
    queryKey: projectKeys.detail(id),
    queryFn: () => projectService.get(id)
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ProjectFormValues) => projectService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      toast.success('Project created.');
    },
    onError: () => toast.error('Unable to create project.')
  });
}

export function useUpdateProject(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ProjectFormValues) => projectService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(id) });
      toast.success('Project updated.');
    },
    onError: () => toast.error('Unable to update project.')
  });
}

export function useUpdateProjectStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: ProjectStatus) => projectService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(id) });
      toast.success('Project status updated.');
    },
    onError: () => toast.error('Unable to update project status.')
  });
}

export function useArchiveProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => projectService.archive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      toast.success('Project archived.');
    },
    onError: () => toast.error('Unable to archive project.')
  });
}
