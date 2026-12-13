import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { homeDashboardKey } from '@/shared/lib/queryKeys';
import { useToast } from '@/shared/ui/use-toast';
import { newsApi, type NewsScope } from '../api/newsApi';

const PAGE_SIZE = 10;

export const newsKeys = {
  all: ['news'] as const,
  feed: ['news', 'feed'] as const,
  article: (slug: string) => ['news', 'article', slug] as const,
  managed: (scope: NewsScope, page: number) => ['news', scope, 'list', page] as const,
  editing: (scope: NewsScope, slug: string) => ['news', scope, 'edit', slug] as const,
};

// ---------- Público ----------

export function useNewsFeed() {
  return useInfiniteQuery({
    queryKey: newsKeys.feed,
    queryFn: ({ pageParam }) => newsApi.list('public', pageParam, PAGE_SIZE),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.last ? undefined : (lastPage.number ?? 0) + 1),
  });
}

export function useNewsArticle(slug: string) {
  return useQuery({
    queryKey: newsKeys.article(slug),
    queryFn: () => newsApi.getBySlug('public', slug),
  });
}

// ---------- Gerenciamento ----------

export function useManagedNews(scope: NewsScope, page: number) {
  return useQuery({
    queryKey: newsKeys.managed(scope, page),
    queryFn: () => newsApi.list(scope, page, PAGE_SIZE),
    placeholderData: keepPreviousData,
  });
}

/** Notícia completa para o formulário: sempre buscada de novo ao abrir. */
export function useNewsToEdit(scope: NewsScope, slug: string) {
  return useQuery({
    queryKey: newsKeys.editing(scope, slug),
    queryFn: () => newsApi.getBySlug(scope, slug),
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}

function useNewsMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: string, failure: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast({ title: 'Sucesso', description: success });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: newsKeys.all }),
        queryClient.invalidateQueries({ queryKey: homeDashboardKey }),
      ]);
    },
    onError: (error) => {
      toast({ title: 'Erro', description: error.message || failure, variant: 'destructive' });
    },
  });
}

export function useSaveNews(scope: NewsScope) {
  return useNewsMutation(
    ({ id, data }: { id?: string; data: FormData }) =>
      id ? newsApi.update(scope, id, data) : newsApi.create(scope, data),
    'Notícia salva com sucesso',
    'Falha ao salvar notícia',
  );
}

export function useDeleteNews(scope: NewsScope) {
  return useNewsMutation(
    (id: string) => newsApi.remove(scope, id),
    'Notícia deletada com sucesso',
    'Falha ao deletar notícia',
  );
}
