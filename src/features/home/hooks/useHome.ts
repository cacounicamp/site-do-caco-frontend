import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { homeDashboardKey } from '@/shared/lib/queryKeys';
import { homeApi, type EventPeriod } from '../api/homeApi';

const EVENTS_PAGE_SIZE = 6;

export function useDashboard() {
  return useQuery({ queryKey: homeDashboardKey, queryFn: homeApi.getDashboard });
}

export function useHomeEvents(period: EventPeriod) {
  return useInfiniteQuery({
    queryKey: ['home', 'events', period],
    queryFn: ({ pageParam }) => homeApi.listEvents(period, pageParam, EVENTS_PAGE_SIZE),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.last ? undefined : (lastPage.number ?? 0) + 1),
  });
}
