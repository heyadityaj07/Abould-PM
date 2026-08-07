import {
  archiveClient,
  createClient,
  getClient,
  getClientOptions,
  getClients,
  updateClient,
  updateClientStatus
} from '@/repositories/clients';
import type { ClientFormValues, ClientStatus } from '@/features/clients/schemas/client';
import type { ClientsSearchParams } from '@/features/clients/lib/search-params';

export const clientService = {
  list: (params: ClientsSearchParams) => getClients(params),
  options: getClientOptions,
  get: getClient,
  create: (data: ClientFormValues) => createClient(data),
  update: (id: string, data: ClientFormValues) => updateClient(id, data),
  updateStatus: (id: string, status: ClientStatus) => updateClientStatus(id, status),
  archive: (id: string) => archiveClient(id)
};
