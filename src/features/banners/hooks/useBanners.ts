import { useMutation, useQuery, useQueryClient, type InvalidateQueryFilters } from '@tanstack/react-query';
import { homeDashboardKey } from '@/shared/lib/queryKeys';
import { useToast } from '@/shared/ui/use-toast';
import { bannersApi, type BannerSummary, type ProgressCallback } from '../api/bannersApi';
import { useToastMutation } from '@/shared/hooks/useToastMutation';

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

// Os banners ativos também aparecem na home
const changedByBanners: InvalidateQueryFilters[] = [{ queryKey: bannerKeys.all }, { queryKey: homeDashboardKey }];

function useInvalidateBanners() {
  const queryClient = useQueryClient();

  return () => Promise.all(changedByBanners.map((filters) => queryClient.invalidateQueries(filters)));
}

function useBannerMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: string, failure: string) {
  return useToastMutation({
    mutationFn,
    success,
    failure,
    invalidate: changedByBanners,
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
