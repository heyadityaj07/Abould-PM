import {
  archiveClient,
  createClient,
  getClient,
  getClients,
  updateClient
} from '@/repositories/clients';
import type { ClientFormValues } from '@/features/clients/schemas/client';
import type { ClientsSearchParams } from '@/features/clients/lib/search-params';

export const clientService = {
  list: (params: ClientsSearchParams) => getClients(params),
  get: getClient,
  create: (data: ClientFormValues) => createClient(data),
  update: (id: string, data: ClientFormValues) => updateClient(id, data),
  archive: (id: string) => archiveClient(id)
};
