import { httpClient } from '@/shared/lib/http';
import { uploadClient } from '@/shared/lib/upload';
import type { Schema } from '@/shared/types/schemas';

export type Submission = Schema<'GallerySubmissionDTO'>;
export type SubmissionStatus = Submission['status'];
export type ModerationItem = Schema<'GalleryModerationItemDTO'>;
export type GalleryReport = Schema<'GalleryReportDTO'>;
export type ReviewResult = Schema<'GalleryReviewResultDTO'>;
export type Decision = Schema<'ReviewGalleryItemsDTO'>['decision'];

/** O que a pessoa escolhe para cada envio. O consentimento é conferido antes, na tela. */
export interface SubmissionOptions {
  caption: string;
  anonymous: boolean;
}

const fields = ({ caption, anonymous }: SubmissionOptions) => ({
  caption: caption.trim() || null,
  anonymous,
  consent: true,
});

type Progress = (percent: number) => void;

export const galleryApi = {
  submitPhoto: async (eventId: string, file: File, options: SubmissionOptions, onProgress: Progress) => {
    const form = new FormData();
    form.append('image', file);
    form.append('consent', 'true');
    form.append('anonymous', String(options.anonymous));
    if (options.caption.trim()) form.append('caption', options.caption.trim());
    await uploadClient.postFormDataWithProgress(`private/user/events/${eventId}/gallery`, form, onProgress);
  },

  submitLink: (eventId: string, url: string, options: SubmissionOptions): Promise<Submission> =>
    httpClient.post(`private/user/events/${eventId}/gallery/links`, { url, ...fields(options) }),

  /** Pede o endereço de envio, manda o arquivo direto para o armazenamento e avisa que terminou. */
  submitVideo: async (eventId: string, file: File, options: SubmissionOptions, onProgress: Progress) => {
    const { id, upload }: Schema<'StartGalleryVideoResponseDTO'> = await httpClient.post(
      `private/user/events/${eventId}/gallery/videos`,
      { contentType: file.type, sizeBytes: file.size, ...fields(options) },
    );
    try {
      const { url, method = 'PUT', headers = {} } = upload;
      if (!url) throw new Error('O servidor não disse para onde enviar o vídeo.');
      await uploadClient.direct({ url, method, headers }, file, onProgress);
      await httpClient.post(`private/user/gallery/${id}/complete`);
    } catch (error) {
      // Sem o arquivo o envio não serve para nada e ainda ocuparia um lugar na fila
      await httpClient.delete(`private/user/gallery/${id}`).catch(() => {});
      throw error;
    }
  },

  listMine: (eventId: string): Promise<Submission[]> => httpClient.get(`private/user/events/${eventId}/gallery/mine`),
  withdraw: (itemId: string): Promise<null> => httpClient.delete(`private/user/gallery/${itemId}`),
  report: (itemId: string, reason: string): Promise<null> =>
    httpClient.post(`private/user/gallery/${itemId}/reports`, { reason }),

  listPending: (page: number, size: number): Promise<Schema<'PageGalleryModerationItemDTO'>> =>
    httpClient.get(`admin/gallery/pending?page=${page}&size=${size}`),
  review: (ids: string[], decision: Decision): Promise<ReviewResult[]> =>
    httpClient.post('admin/gallery/review', { ids, decision }),
  listReports: (page: number, size: number): Promise<Schema<'PageGalleryReportDTO'>> =>
    httpClient.get(`admin/gallery/reports?page=${page}&size=${size}`),
  dismissReport: (reportId: string): Promise<null> => httpClient.delete(`admin/gallery/reports/${reportId}`),
};
