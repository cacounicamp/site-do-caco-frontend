import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';

export type Dashboard = Schema<'DashboardDTO'>;

export const homeApi = {
  getDashboard: (): Promise<Dashboard> => httpClient.get('public/home'),
};
