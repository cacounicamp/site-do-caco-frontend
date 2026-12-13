import { useQuery } from '@tanstack/react-query';
import { homeDashboardKey } from '@/shared/lib/queryKeys';
import { warningsApi, type WarningInput } from '../api/warningsApi';
import { useToastMutation } from '@/shared/hooks/useToastMutation';

export const warningKeys = { all: ['warnings'] as const };

export function useWarnings() {
  return useQuery({ queryKey: warningKeys.all, queryFn: warningsApi.list });
}

function useWarningMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: string, failure: string) {
  return useToastMutation({
    mutationFn,
    success,
    failure,
    invalidate: [{ queryKey: warningKeys.all }, { queryKey: homeDashboardKey }],
  });
}

export function useSaveWarning() {
  return useWarningMutation(
    ({ id, input }: { id?: string; input: WarningInput }) =>
      id ? warningsApi.update(id, input) : warningsApi.create(input),
    'Aviso salvo',
    'Erro ao salvar aviso',
  );
}

export function useDeleteWarning() {
  return useWarningMutation(warningsApi.remove, 'Aviso excluído', 'Erro ao excluir aviso');
}

export function useExpireWarning() {
  return useWarningMutation(warningsApi.expire, 'Aviso marcado como expirado', 'Erro ao expirar aviso');
}
