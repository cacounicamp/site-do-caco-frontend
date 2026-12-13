import { httpClient } from '@/shared/lib/http';
import type { Schema } from '@/shared/types/schemas';

export type Sticker = Schema<'StickerPublicDTO'>;
export type OwnedSticker = Schema<'MyStickerDTO'>;
export type ClaimedSticker = Schema<'ClaimStickerResponseDTO'>;
export type RedemptionCode = Schema<'RedemptionCodeDTO'>;
export type CodeBatch = Schema<'RedemptionCodeBatchResponseDTO'>;
export type CodeBatchInput = Schema<'GenerateRedemptionCodesDTO'>;

// O álbum mostra tudo de uma vez
const PAGE_SIZE = 1000;

export const stickersApi = {
  list: (): Promise<Schema<'PageStickerPublicDTO'>> => httpClient.get(`public/stickers?page=0&size=${PAGE_SIZE}`),
  listMine: (): Promise<Schema<'PageMyStickerDTO'>> => httpClient.get(`user/stickers?page=0&size=${PAGE_SIZE}`),
  claim: (code: string): Promise<ClaimedSticker> => httpClient.post('user/stickers/claim', { code }),

  create: (data: FormData): Promise<Sticker> => httpClient.postFormData('admin/stickers', data),
  update: (id: string, data: FormData): Promise<Sticker> => httpClient.putFormData(`admin/stickers/${id}`, data),
  listCodes: (id: string): Promise<RedemptionCode[]> => httpClient.get(`admin/stickers/${id}/codes`),
  generateCodes: (id: string, input: CodeBatchInput): Promise<CodeBatch> =>
    httpClient.post(`admin/stickers/${id}/codes`, input),
};
