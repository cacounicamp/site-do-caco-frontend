import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useIsMobile } from './useMediaQuery';

interface Page<T> {
  content?: T[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  last?: boolean;
}

/**
 * Uma lista paginada pelo backend: no computador, uma página por vez (`page`);
 * no celular, os trechos se acumulam conforme a rolagem (`more`, para o `InfiniteSentinel`).
 */
export function usePagedList<T>(
  queryKey: readonly unknown[],
  queryPage: (page: number) => Promise<Page<T>>,
  page: number,
) {
  const scrolling = useIsMobile();
  const paged = useQuery({
    queryKey: [...queryKey, page],
    queryFn: () => queryPage(page),
    placeholderData: keepPreviousData,
    enabled: !scrolling,
  });
  const infinite = useInfiniteQuery({
    queryKey: [...queryKey, 'scroll'],
    queryFn: ({ pageParam }) => queryPage(pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.last ? undefined : (lastPage.number ?? 0) + 1),
    placeholderData: keepPreviousData,
    enabled: scrolling,
  });
  const query = scrolling ? infinite : paged;
  const pages = scrolling ? infinite.data?.pages : paged.data && [paged.data];
  const latest = pages?.at(-1);

  return {
    scrolling,
    items: pages?.flatMap((chunk) => chunk.content ?? []) ?? [],
    total: latest?.totalElements ?? 0,
    totalPages: latest?.totalPages ?? 0,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isPlaceholderData: query.isPlaceholderData,
    error: query.data ? null : query.error,
    refetch: query.refetch,
    more: {
      hasMore: scrolling && infinite.hasNextPage,
      loading: infinite.isFetchingNextPage,
      failed: infinite.isFetchNextPageError,
      onLoadMore: infinite.fetchNextPage,
    },
  };
}
