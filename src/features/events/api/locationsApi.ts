import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';

export type Location = Schema<'LocationDTO'>;
/** `null` apaga o campo no backend. */
export type LocationInput = { name: string; address: string | null; locationUrl: string | null };

export const locationsApi = {
  list: (): Promise<Location[]> => httpClient.get('admin/locations'),
  create: (input: LocationInput): Promise<Location> => httpClient.post('admin/locations', input),
  update: (id: string, input: LocationInput): Promise<Location> => httpClient.put(`admin/locations/${id}`, input),
  /** Falha com 400 se o local for usado por algum evento. */
  remove: (id: string): Promise<null> => httpClient.delete(`admin/locations/${id}`),
};
