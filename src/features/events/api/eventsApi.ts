import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';

export type EventDetail = Schema<'EventResponseDTO'>;
export type EventSummary = Schema<'EventSummaryDTO'>;
export type EventPage = Schema<'PageEventSummaryDTO'>;
export type GalleryItem = Schema<'EventGalleryItemDTO'>;
export type ParticipationStatus = Schema<'SaveEventRequestDTO'>['status'];
export type EventPeriod = 'upcoming' | 'past';

export const eventsApi = {
  list: (period: EventPeriod, page: number, size: number): Promise<EventPage> =>
    httpClient.get(`public/events/${period}?page=${page}&size=${size}`),
  /** O mês vem com alguns dias dos meses vizinhos. `month` vai de 1 a 12. */
  listByMonth: (year: number, month: number): Promise<EventPage> =>
    httpClient.get(`public/events/month?year=${year}&month=${month}&page=0&size=100`),
  getById: (id: string): Promise<EventDetail> => httpClient.get(`public/events/${id}`),
  getBySlug: (slug: string): Promise<EventDetail> => httpClient.get(`public/events/slug/${slug}`),

  saveParticipation: (id: string, status: ParticipationStatus): Promise<null> =>
    httpClient.post(`private/user/events/${id}/save`, { status }),
  removeParticipation: (id: string): Promise<null> => httpClient.delete(`private/user/events/${id}/save`),

  create: (data: FormData): Promise<EventDetail> => httpClient.postFormData('admin/events', data),
  update: (id: string, data: FormData): Promise<EventDetail> => httpClient.putFormData(`admin/events/${id}`, data),
  remove: (id: string): Promise<null> => httpClient.delete(`admin/events/${id}`),

  addGalleryItem: (eventId: string, data: FormData): Promise<GalleryItem> =>
    httpClient.postFormData(`admin/events/${eventId}/gallery`, data),
  updateGalleryCaption: (eventId: string, itemId: string, caption: string): Promise<GalleryItem> =>
    httpClient.put(`admin/events/${eventId}/gallery/${itemId}`, { caption }),
  removeGalleryItem: (eventId: string, itemId: string): Promise<null> =>
    httpClient.delete(`admin/events/${eventId}/gallery/${itemId}`),
};
