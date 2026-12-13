import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/shared/ui/use-toast';
import { stickersApi, type CodeBatchInput } from '../api/stickersApi';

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
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: stickersApi.claim,
    onSuccess: ({ sticker }) => {
      toast({ title: 'Figurinha resgatada!', description: `Você ganhou: ${sticker.name}` });
      return queryClient.invalidateQueries({ queryKey: stickerKeys.mine });
    },
    onError: (error) => {
      toast({
        title: 'Erro ao resgatar',
        description: error.message || 'Não foi possível resgatar a figurinha.',
        variant: 'destructive',
      });
    },
  });
}

// ---------- Gerenciamento ----------

export function useSaveSticker() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: FormData }) =>
      id ? stickersApi.update(id, data) : stickersApi.create(data),
    onSuccess: () => {
      toast({ title: 'Figurinha salva' });
      return queryClient.invalidateQueries({ queryKey: stickerKeys.all });
    },
    onError: (error) => {
      toast({ title: 'Erro ao salvar figurinha', description: error.message, variant: 'destructive' });
    },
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
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (input: CodeBatchInput) => stickersApi.generateCodes(id, input),
    onSuccess: ({ codes }) => {
      toast({ title: `${codes.length} código(s) gerado(s)` });
      return queryClient.invalidateQueries({ queryKey: stickerKeys.codes(id) });
    },
    onError: (error) => {
      toast({ title: 'Erro ao gerar códigos', description: error.message, variant: 'destructive' });
    },
  });
}
