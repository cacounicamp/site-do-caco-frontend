import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';

export type WhatsAppGroup = Schema<'WhatsAppGroupDTO'>;
export type WhatsAppGroupInput = Schema<'WhatsAppGroupRequest'>;

export const whatsappGroupsApi = {
  list: (): Promise<WhatsAppGroup[]> => httpClient.get('admin/whatsapp-groups'),
  create: (input: WhatsAppGroupInput): Promise<WhatsAppGroup> => httpClient.post('admin/whatsapp-groups', input),
  update: (id: string, input: WhatsAppGroupInput): Promise<WhatsAppGroup> =>
    httpClient.put(`admin/whatsapp-groups/${id}`, input),
  remove: (id: string): Promise<null> => httpClient.delete(`admin/whatsapp-groups/${id}`),
};
