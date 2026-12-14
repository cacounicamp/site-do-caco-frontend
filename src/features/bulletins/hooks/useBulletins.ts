import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { homeDashboardKey } from '@/shared/lib/queryKeys';
import { bulletinsApi, type BulletinScope } from '../api/bulletinsApi';
import { useToastMutation } from '@/shared/hooks/useToastMutation';

const PAGE_SIZE = 10;

export const bulletinKeys = {
  all: ['bulletins'] as const,
  feed: ['bulletins', 'feed'] as const,
  article: (slug: string) => ['bulletins', 'article', slug] as const,
  managed: (scope: BulletinScope, page: number) => ['bulletins', scope, 'list', page] as const,
  editing: (scope: BulletinScope, slug: string) => ['bulletins', scope, 'edit', slug] as const,
};

// ---------- Público ----------

export function useBulletinFeed() {
  return useInfiniteQuery({
    queryKey: bulletinKeys.feed,
    queryFn: ({ pageParam }) => bulletinsApi.list('public', pageParam, PAGE_SIZE),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.last ? undefined : (lastPage.number ?? 0) + 1),
  });
}

export function useBulletinArticle(slug: string) {
  return useQuery({
    queryKey: bulletinKeys.article(slug),
    queryFn: () => bulletinsApi.getBySlug('public', slug),
  });
}

// ---------- Gerenciamento ----------

export function useManagedBulletins(scope: BulletinScope, page: number) {
  return useQuery({
    queryKey: bulletinKeys.managed(scope, page),
    queryFn: () => bulletinsApi.list(scope, page, PAGE_SIZE),
    placeholderData: keepPreviousData,
  });
}

/** Informe completo para o formulário: sempre buscado de novo ao abrir. */
export function useBulletinToEdit(scope: BulletinScope, slug: string) {
  return useQuery({
    queryKey: bulletinKeys.editing(scope, slug),
    queryFn: () => bulletinsApi.getBySlug(scope, slug),
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}

function useBulletinMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: string, failure: string) {
  return useToastMutation({
    mutationFn,
    success: { title: 'Sucesso', description: success },
    failure: (error) => ({ title: 'Erro', description: error.message || failure }),
    invalidate: [{ queryKey: bulletinKeys.all }, { queryKey: homeDashboardKey }],
  });
}

export function useSaveBulletin(scope: BulletinScope) {
  return useBulletinMutation(
    ({ id, data }: { id?: string; data: FormData }) =>
      id ? bulletinsApi.update(scope, id, data) : bulletinsApi.create(scope, data),
    'Informe salvo com sucesso',
    'Falha ao salvar informe',
  );
}

export function useDeleteBulletin(scope: BulletinScope) {
  return useBulletinMutation(
    (id: string) => bulletinsApi.remove(scope, id),
    'Informe excluído com sucesso',
    'Falha ao excluir informe',
  );
}
