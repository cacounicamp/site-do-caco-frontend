import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';

export type NewsSummary = Schema<'NewsSummaryDTO'>;
export type NewsDetail = Schema<'NewsDetailDTO'>;
export type NewsPage = Schema<'PageNewsSummaryDTO'>;

/** Quem gerencia: o admin vê todas as notícias; o editor, só as próprias. */
export type NewsScope = 'admin' | 'editor';

const listNews = (scope: NewsScope | 'public', page: number, size: number): Promise<NewsPage> =>
  httpClient.get(`${scope}/news?page=${page}&size=${size}&sort=publishedAt,desc`);

const getNews = (scope: NewsScope | 'public', slug: string): Promise<NewsDetail> =>
  httpClient.get(`${scope}/news/${slug}`);

export const newsApi = {
  list: listNews,
  getBySlug: getNews,
  create: (scope: NewsScope, data: FormData): Promise<NewsDetail> =>
    httpClient.postFormData(`${scope}/news`, data),
  update: (scope: NewsScope, id: string, data: FormData): Promise<NewsDetail> =>
    httpClient.putFormData(`${scope}/news/${id}`, data),
  remove: (scope: NewsScope, id: string): Promise<null> => httpClient.delete(`${scope}/news/${id}`),
};
