import { useQuery } from '@tanstack/react-query';
import { stickersApi, type CodeBatchInput } from '../api/stickersApi';
import { useToastMutation } from '@/shared/hooks/useToastMutation';

export const stickerKeys = {
  all: ['stickers'] as const,
  catalog: ['stickers', 'catalog'] as const,
  mine: ['stickers', 'mine'] as const,
  codes: (id: string) => ['stickers', 'codes', id] as const,
};

export function useStickerCatalog() {
  return useQuery({
    queryKey: stickerKeys.catalog,
    queryFn: stickersApi.list,
    select: (page) => page.content,
  });
}

/** Figurinhas de quem está logade. */
export function useMyStickers() {
  return useQuery({
    queryKey: stickerKeys.mine,
    queryFn: stickersApi.listMine,
    select: (page) => page.content,
  });
}

export function useClaimSticker() {
  return useToastMutation({
    mutationFn: stickersApi.claim,
    success: ({ sticker }) => ({ title: 'Figurinha resgatada!', description: `Você ganhou: ${sticker.name}` }),
    failure: (error) => ({
      title: 'Erro ao resgatar',
      description: error.message || 'Não foi possível resgatar a figurinha.',
    }),
    invalidate: [{ queryKey: stickerKeys.mine }],
  });
}

// ---------- Gerenciamento ----------

export function useSaveSticker() {
  return useToastMutation({
    mutationFn: ({ id, data }: { id?: string; data: FormData }) =>
      id ? stickersApi.update(id, data) : stickersApi.create(data),
    success: 'Figurinha salva',
    failure: 'Erro ao salvar figurinha',
    invalidate: [{ queryKey: stickerKeys.all }],
  });
}

export function useStickerCodes(id: string) {
  return useQuery({
    queryKey: stickerKeys.codes(id),
    queryFn: () => stickersApi.listCodes(id),
    // Resgates acontecem a qualquer momento
    staleTime: 0,
  });
}

export function useGenerateCodes(id: string) {
  return useToastMutation({
    mutationFn: (input: CodeBatchInput) => stickersApi.generateCodes(id, input),
    success: ({ codes }) => `${codes.length} código(s) gerado(s)`,
    failure: 'Erro ao gerar códigos',
    invalidate: [{ queryKey: stickerKeys.codes(id) }],
  });
}
