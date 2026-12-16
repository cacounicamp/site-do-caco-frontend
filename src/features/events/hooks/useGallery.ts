import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/shared/hooks/useAuth';
import { usePagedList } from '@/shared/hooks/usePagedList';
import { useToastMutation } from '@/shared/hooks/useToastMutation';
import { useToast } from '@/shared/ui/use-toast';
import { eventsApi } from '../api/eventsApi';
import { galleryApi, type Decision } from '../api/galleryApi';
import { eventKeys } from './useEvents';

export const galleryKeys = {
  mine: (eventId: string, userId: string | undefined) => ['gallery', 'mine', eventId, userId] as const,
  moderation: ['gallery', 'moderation'] as const,
  pending: ['gallery', 'moderation', 'pending'] as const,
  pendingCount: ['gallery', 'moderation', 'count'] as const,
  reports: ['gallery', 'moderation', 'reports'] as const,
  reportCount: ['gallery', 'moderation', 'reports', 'count'] as const,
};

// ---------- Estudante ----------

/** Os envios da pessoa neste evento. Enquanto um vídeo está sendo convertido, confere de novo sozinho. */
export function useMySubmissions(eventId: string) {
  const { user, isAuthenticated } = useAuth();
  return useQuery({
    queryKey: galleryKeys.mine(eventId, user?.id),
    queryFn: () => galleryApi.listMine(eventId),
    enabled: isAuthenticated,
    refetchInterval: (query) => (query.state.data?.some((item) => item.status === 'PROCESSING') ? 8000 : false),
  });
}

export function useWithdrawSubmission() {
  return useToastMutation({
    mutationFn: galleryApi.withdraw,
    success: 'Envio retirado',
    failure: 'Erro ao retirar o envio',
    // Se já estava aprovado, ele também sai da galeria do evento
    invalidate: [{ queryKey: ['gallery'] }, { queryKey: eventKeys.all }],
  });
}

export function useReportItem() {
  return useToastMutation({
    mutationFn: ({ itemId, reason }: { itemId: string; reason: string }) => galleryApi.report(itemId, reason),
    success: { title: 'Denúncia enviada', description: 'A administração do site vai dar uma olhada.' },
    failure: 'Erro ao enviar a denúncia',
    invalidate: [{ queryKey: galleryKeys.moderation }],
  });
}

// ---------- Moderação ----------

const PAGE_SIZE = 30;

export function usePendingCount() {
  return useQuery({
    queryKey: galleryKeys.pendingCount,
    queryFn: () => galleryApi.listPending(0, 1),
    select: (page) => page.totalElements ?? 0,
    refetchInterval: 60_000,
  });
}

export function useReportCount() {
  return useQuery({
    queryKey: galleryKeys.reportCount,
    queryFn: () => galleryApi.listReports(0, 1),
    select: (page) => page.totalElements ?? 0,
    refetchInterval: 60_000,
  });
}

export const usePendingItems = (page: number) =>
  usePagedList(galleryKeys.pending, (next) => galleryApi.listPending(next, PAGE_SIZE), page);

export const useReports = (page: number) =>
  usePagedList(galleryKeys.reports, (next) => galleryApi.listReports(next, PAGE_SIZE), page);

export function useReview() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useToastMutation({
    mutationFn: async ({ ids, decision, quiet = false }: { ids: string[]; decision: Decision; quiet?: boolean }) => {
      const results = await galleryApi.review(ids, decision);
      // O backend responde item por item: uns podem passar e outros não
      const failed = results.filter((result) => !result.success);
      if (failed.length > 0 && failed.length < results.length) {
        toast({
          title: `${failed.length} de ${results.length} não puderam ser revisados`,
          description: failed[0].error ?? undefined,
          variant: 'destructive',
        });
      }
      if (failed.length > 0 && failed.length === results.length) {
        await queryClient.invalidateQueries({ queryKey: galleryKeys.moderation });
        throw new Error(failed[0].error ?? 'Tente de novo.');
      }
      return { decision, quiet, done: results.length - failed.length };
    },
    success: ({ decision, quiet, done }) => {
      if (quiet) return null;
      if (decision === 'APPROVE') return done === 1 ? 'Envio publicado' : `${done} envios publicados`;
      return done === 1 ? 'Envio recusado' : `${done} envios recusados`;
    },
    failure: 'Erro ao revisar',
    invalidate: [{ queryKey: galleryKeys.moderation }, { queryKey: eventKeys.all }],
  });
}

export function useDismissReport() {
  return useToastMutation({
    mutationFn: galleryApi.dismissReport,
    success: 'Denúncia descartada',
    failure: 'Erro ao descartar a denúncia',
    invalidate: [{ queryKey: galleryKeys.reports }],
  });
}

export function useTakeDown() {
  return useToastMutation({
    mutationFn: ({ eventId, itemId }: { eventId: string; itemId: string }) =>
      eventsApi.removeGalleryItem(eventId, itemId),
    success: 'Item tirado do ar',
    failure: 'Erro ao tirar o item do ar',
    invalidate: [{ queryKey: galleryKeys.moderation }, { queryKey: eventKeys.all }],
  });
}
