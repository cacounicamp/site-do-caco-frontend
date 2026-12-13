import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';

export type Warning = Schema<'WarningDTO'>;
export type WarningInput = Schema<'CreateWarningDTO'>;
export type SeverityLevel = NonNullable<Warning['severityLevel']>;

export const warningsApi = {
  list: (): Promise<Warning[]> => httpClient.get('admin/warnings'),
  create: (input: WarningInput): Promise<Warning> => httpClient.post('admin/warnings', input),
  update: (id: string, input: WarningInput): Promise<Warning> => httpClient.put(`admin/warnings/${id}`, input),
  remove: (id: string): Promise<null> => httpClient.delete(`admin/warnings/${id}`),
  expire: (id: string): Promise<null> => httpClient.put(`admin/warnings/${id}/expire`),
};
