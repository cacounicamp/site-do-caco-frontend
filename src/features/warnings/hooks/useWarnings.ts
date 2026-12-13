import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { homeDashboardKey } from '@/shared/lib/queryKeys';
import { useToast } from '@/shared/ui/use-toast';
import { warningsApi, type WarningInput } from '../api/warningsApi';

export const warningKeys = { all: ['warnings'] as const };

export function useWarnings() {
  return useQuery({ queryKey: warningKeys.all, queryFn: warningsApi.list });
}

function useWarningMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: string, failure: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast({ title: success });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: warningKeys.all }),
        queryClient.invalidateQueries({ queryKey: homeDashboardKey }),
      ]);
    },
    onError: (error) => {
      toast({ title: failure, description: error.message, variant: 'destructive' });
    },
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
