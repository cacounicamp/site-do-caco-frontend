import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { homeDashboardKey } from '@/shared/lib/queryKeys';
import { useToast } from '@/shared/ui/use-toast';
import { bannersApi, type BannerSummary, type ProgressCallback } from '../api/bannersApi';

export const bannerKeys = {
  all: ['banners'] as const,
  active: ['banners', 'active'] as const,
  inactive: ['banners', 'inactive'] as const,
};

export function useActiveBanners() {
  return useQuery({ queryKey: bannerKeys.active, queryFn: bannersApi.listActive });
}

export function useInactiveBanners() {
  return useQuery({ queryKey: bannerKeys.inactive, queryFn: bannersApi.listInactive });
}

function useInvalidateBanners() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: bannerKeys.all }),
      queryClient.invalidateQueries({ queryKey: homeDashboardKey }),
    ]);
}

function useBannerMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: string, failure: string) {
  const invalidate = useInvalidateBanners();
  const { toast } = useToast();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast({ title: success });
      return invalidate();
    },
    onError: (error) => {
      toast({ title: failure, description: error.message, variant: 'destructive' });
    },
  });
}

export function useSaveBanner() {
  return useBannerMutation(
    ({ id, data, onProgress }: { id?: string; data: FormData; onProgress?: ProgressCallback }) =>
      id ? bannersApi.update(id, data, onProgress) : bannersApi.create(data, onProgress),
    'Banner salvo',
    'Erro ao salvar banner',
  );
}

export function useToggleBanner() {
  return useBannerMutation(bannersApi.toggle, 'Status do banner alterado', 'Erro ao alterar status');
}

export function useDeleteBanner() {
  return useBannerMutation(bannersApi.remove, 'Banner excluído', 'Erro ao excluir banner');
}

/** Recebe a lista ativa já na nova ordem e a mostra antes da resposta do servidor. */
export function useReorderBanners() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateBanners();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (banners: BannerSummary[]) => bannersApi.reorder(banners.map((banner) => banner.id)),
    onMutate: async (banners) => {
      await queryClient.cancelQueries({ queryKey: bannerKeys.active });
      const previous = queryClient.getQueryData<BannerSummary[]>(bannerKeys.active);
      queryClient.setQueryData(bannerKeys.active, banners);
      return { previous };
    },
    onError: (error, _banners, context) => {
      queryClient.setQueryData(bannerKeys.active, context?.previous);
      toast({ title: 'Erro ao reordenar', description: error.message, variant: 'destructive' });
    },
    onSettled: invalidate,
  });
}
