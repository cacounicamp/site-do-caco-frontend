import { httpClient } from '@/shared/lib/http';
import { uploadClient } from '@/shared/lib/upload';
import type { Schema } from '@/shared/types/schemas';

export type Banner = Schema<'Banner'>;
export type BannerSummary = Schema<'BannerDTO'>;

export type ProgressCallback = (percent: number) => void;

export const bannersApi = {
  listActive: (): Promise<BannerSummary[]> => httpClient.get('admin/banners/active'),
  listInactive: (): Promise<BannerSummary[]> => httpClient.get('admin/banners/inactive'),
  create: (data: FormData, onProgress?: ProgressCallback) =>
    uploadClient.postFormDataWithProgress('admin/banners', data, onProgress) as Promise<Banner>,
  update: (id: string, data: FormData, onProgress?: ProgressCallback) =>
    uploadClient.putFormDataWithProgress(`admin/banners/${id}`, data, onProgress) as Promise<Banner>,
  remove: (id: string): Promise<null> => httpClient.delete(`admin/banners/${id}`),
  toggle: (id: string): Promise<Banner> => httpClient.put(`admin/banners/${id}/toggle`),
  reorder: (bannerIds: string[]): Promise<null> => httpClient.put('admin/banners/reorder', { bannerIds }),
};
