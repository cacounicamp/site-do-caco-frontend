import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';

export type BulletinSummary = Schema<'BulletinSummaryDTO'>;
export type BulletinDetail = Schema<'BulletinDetailDTO'>;
export type BulletinPage = Schema<'PageBulletinSummaryDTO'>;

/** Quem gerencia: o admin vê todos os informes; o editor, só os próprios. */
export type BulletinScope = 'admin' | 'editor';

const listBulletins = (scope: BulletinScope | 'public', page: number, size: number): Promise<BulletinPage> =>
  httpClient.get(`${scope}/bulletins?page=${page}&size=${size}&sort=publishedAt,desc`);

const getBulletin = (scope: BulletinScope | 'public', slug: string): Promise<BulletinDetail> =>
  httpClient.get(`${scope}/bulletins/${slug}`);

export const bulletinsApi = {
  list: listBulletins,
  getBySlug: getBulletin,
  create: (scope: BulletinScope, data: FormData): Promise<BulletinDetail> =>
    httpClient.postFormData(`${scope}/bulletins`, data),
  update: (scope: BulletinScope, id: string, data: FormData): Promise<BulletinDetail> =>
    httpClient.putFormData(`${scope}/bulletins/${id}`, data),
  remove: (scope: BulletinScope, id: string): Promise<null> => httpClient.delete(`${scope}/bulletins/${id}`),
};
