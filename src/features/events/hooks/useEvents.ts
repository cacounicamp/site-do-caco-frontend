import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { analyticsService } from '@/shared/services/analyticsService';
import { useToast } from '@/shared/ui/use-toast';
import { eventsApi, type EventDetail, type EventPeriod, type ParticipationStatus } from '../api/eventsApi';

export const eventKeys = {
  all: ['events'] as const,
  timeline: (period: EventPeriod, size: number) => ['events', 'timeline', period, size] as const,
  month: (year: number, month: number) => ['events', 'month', year, month] as const,
  detail: (slug: string) => ['events', 'detail', slug] as const,
  managed: ['events', 'managed'] as const,
  editing: (id: string) => ['events', 'editing', id] as const,
};

// ---------- Público ----------

export function useEventTimeline(period: EventPeriod, size: number) {
  return useInfiniteQuery({
    queryKey: eventKeys.timeline(period, size),
    queryFn: ({ pageParam }) => eventsApi.list(period, pageParam, size),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.last ? undefined : (lastPage.number ?? 0) + 1),
  });
}

/** `month` vai de 1 a 12. Ao trocar de mês, o anterior fica na tela até o novo chegar. */
export function useMonthEvents(year: number, month: number) {
  return useQuery({
    queryKey: eventKeys.month(year, month),
    queryFn: () => eventsApi.listByMonth(year, month),
    select: (page) => page.content,
    placeholderData: keepPreviousData,
  });
}

export function useEvent(slug: string) {
  return useQuery({ queryKey: eventKeys.detail(slug), queryFn: () => eventsApi.getBySlug(slug) });
}

/** Marca a participação; escolher a opção já marcada a remove. */
export function useParticipation(slug: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ event, status }: { event: EventDetail; status: ParticipationStatus }) => {
      const context = { eventId: event.id, eventTitle: event.title };
      if (event.userParticipationStatus === status) {
        await eventsApi.removeParticipation(event.id);
        analyticsService.track('CANCEL_EVENT_PARTICIPATION', context);
        return null;
      }
      await eventsApi.saveParticipation(event.id, status);
      analyticsService.track('PARTICIPATE_EVENT', { ...context, status });
      return status;
    },
    onSuccess: (status) => {
      queryClient.setQueryData<EventDetail>(
        eventKeys.detail(slug),
        (event) => event && { ...event, userParticipationStatus: status },
      );
    },
    onError: () => {
      toast({
        title: 'Erro ao salvar',
        description: 'Não foi possível atualizar sua participação. Tente novamente.',
        variant: 'destructive',
      });
    },
  });
}

// ---------- Gerenciamento ----------

const MANAGED_LIMIT = 100;

/** Próximos e passados numa lista só, do mais recente para o mais antigo. */
export function useManagedEvents() {
  return useQuery({
    queryKey: eventKeys.managed,
    queryFn: async () => {
      const pages = await Promise.all([
        eventsApi.list('upcoming', 0, MANAGED_LIMIT),
        eventsApi.list('past', 0, MANAGED_LIMIT),
      ]);
      return pages
        .flatMap((page) => page.content ?? [])
        .sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate));
    },
  });
}

/** Evento completo para o formulário: sempre buscado de novo ao abrir. */
export function useEventToEdit(id: string) {
  return useQuery({
    queryKey: eventKeys.editing(id),
    queryFn: () => eventsApi.getById(id),
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}

// O evento aberto no formulário fica de fora, para não ser buscado de novo após ser excluído
const invalidateLists = (queryClient: QueryClient) =>
  queryClient.invalidateQueries({
    queryKey: eventKeys.all,
    predicate: (query) => query.queryKey[1] !== 'editing',
  });

function useEventMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: string, failure: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast({ title: success });
      return invalidateLists(queryClient);
    },
    onError: (error) => {
      toast({ title: failure, description: error.message, variant: 'destructive' });
    },
  });
}

export function useSaveEvent() {
  return useEventMutation(
    ({ id, data }: { id?: string; data: FormData }) => (id ? eventsApi.update(id, data) : eventsApi.create(data)),
    'Evento salvo',
    'Erro ao salvar evento',
  );
}

export function useDeleteEvent() {
  return useEventMutation(eventsApi.remove, 'Evento excluído', 'Erro ao excluir evento');
}

// ---------- Galeria ----------

function useInvalidateGallery(eventId: string) {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: eventKeys.editing(eventId) }),
      invalidateLists(queryClient),
    ]);
}

/**
 * Envia um item por vez, para um erro não derrubar os demais.
 * Resolve com os ids (os da fila) que falharam.
 */
export function useAddGalleryItems(eventId: string) {
  const invalidate = useInvalidateGallery(eventId);

  return useMutation({
    mutationFn: async ({
      entries,
      onProgress,
    }: {
      entries: { id: string; data: FormData }[];
      onProgress: (done: number) => void;
    }) => {
      const failed: string[] = [];
      for (const [index, entry] of entries.entries()) {
        try {
          await eventsApi.addGalleryItem(eventId, entry.data);
        } catch {
          failed.push(entry.id);
        }
        onProgress(index + 1);
      }
      return failed;
    },
    onSettled: invalidate,
  });
}

export function useUpdateGalleryCaption(eventId: string) {
  const invalidate = useInvalidateGallery(eventId);
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ itemId, caption }: { itemId: string; caption: string }) =>
      eventsApi.updateGalleryCaption(eventId, itemId, caption),
    onSuccess: () => {
      toast({ title: 'Legenda atualizada' });
      return invalidate();
    },
    onError: (error) => {
      toast({ title: 'Erro ao salvar legenda', description: error.message, variant: 'destructive' });
    },
  });
}

export function useDeleteGalleryItem(eventId: string) {
  const invalidate = useInvalidateGallery(eventId);
  const { toast } = useToast();

  return useMutation({
    mutationFn: (itemId: string) => eventsApi.removeGalleryItem(eventId, itemId),
    onSuccess: () => {
      toast({ title: 'Item removido' });
      return invalidate();
    },
    onError: (error) => {
      toast({ title: 'Erro ao remover', description: error.message, variant: 'destructive' });
    },
  });
}
