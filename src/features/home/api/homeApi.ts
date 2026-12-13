import { httpClient } from '@/shared/lib/http';
import { eventService } from '@/shared/services/eventService';
import type { Schema } from '@/shared/types/schemas';

export type Dashboard = Schema<'DashboardDTO'>;
export type EventPage = Schema<'PageEventSummaryDTO'>;
export type EventPeriod = 'upcoming' | 'past';

export const homeApi = {
  getDashboard: (): Promise<Dashboard> => httpClient.get('public/home'),
  // Passa a usar a feature de eventos quando ela for migrada
  listEvents: (period: EventPeriod, page: number, size: number): Promise<EventPage> =>
    (period === 'upcoming'
      ? eventService.getUpcomingEvents(page, size)
      : eventService.getPastEvents(page, size)) as Promise<EventPage>,
};
