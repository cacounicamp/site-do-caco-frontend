import { useQuery } from '@tanstack/react-query';
import { homeDashboardKey } from '@/shared/lib/queryKeys';
import { homeApi } from '../api/homeApi';

export function useDashboard() {
  return useQuery({ queryKey: homeDashboardKey, queryFn: homeApi.getDashboard });
}
