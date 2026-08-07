import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { clientService } from '@/features/clients/services/client-service';
import type { ClientFormValues, ClientStatus } from '@/features/clients/schemas/client';
import type { ClientsSearchParams } from '@/features/clients/lib/search-params';

export const clientKeys = {
  all: ['clients'] as const,
  lists: () => [...clientKeys.all, 'list'] as const,
  list: (params: ClientsSearchParams) => [...clientKeys.lists(), params] as const,
  options: () => [...clientKeys.all, 'options'] as const,
  detail: (id: string) => [...clientKeys.all, 'detail', id] as const
};

export function useClientsQuery(params: ClientsSearchParams) {
  return useSuspenseQuery({
    queryKey: clientKeys.list(params),
    queryFn: () => clientService.list(params)
  });
}

// Used to populate Client pickers on other modules' forms (e.g. Projects).
export function useClientOptions() {
  return useQuery({
    queryKey: clientKeys.options(),
    queryFn: clientService.options
  });
}

export function useClientQuery(id: string) {
  return useSuspenseQuery({
    queryKey: clientKeys.detail(id),
    queryFn: () => clientService.get(id)
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ClientFormValues) => clientService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() });
      queryClient.invalidateQueries({ queryKey: clientKeys.options() });
      toast.success('Client created.');
    },
    onError: () => toast.error('Unable to create client.')
  });
}

export function useUpdateClient(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ClientFormValues) => clientService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() });
      queryClient.invalidateQueries({ queryKey: clientKeys.detail(id) });
      toast.success('Client updated.');
    },
    onError: () => toast.error('Unable to update client.')
  });
}

export function useUpdateClientStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: ClientStatus) => clientService.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() });
      queryClient.invalidateQueries({ queryKey: clientKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: clientKeys.options() });
      toast.success('Client status updated.');
    },
    onError: () => toast.error('Unable to update client status.')
  });
}

export function useArchiveClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => clientService.archive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() });
      queryClient.invalidateQueries({ queryKey: clientKeys.options() });
      toast.success('Client archived.');
    },
    onError: () => toast.error('Unable to archive client.')
  });
}
