import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/shared/ui/use-toast';
import { locationsApi, type LocationInput } from '../api/locationsApi';

export const locationKeys = { all: ['locations'] as const };

export function useLocations() {
  return useQuery({
    queryKey: locationKeys.all,
    queryFn: locationsApi.list,
    // Um local recém-cadastrado em outra aba aparece ao voltar para esta
    staleTime: 0,
    select: (locations) => [...locations].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
  });
}

function useLocationMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: string, failure: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast({ title: success });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: locationKeys.all }),
        // Os eventos mostram o nome do local
        queryClient.invalidateQueries({ queryKey: ['events'] }),
      ]);
    },
    onError: (error) => {
      toast({ title: failure, description: error.message, variant: 'destructive' });
    },
  });
}

export function useSaveLocation() {
  return useLocationMutation(
    ({ id, input }: { id?: string; input: LocationInput }) =>
      id ? locationsApi.update(id, input) : locationsApi.create(input),
    'Local salvo',
    'Erro ao salvar local',
  );
}

export function useDeleteLocation() {
  return useLocationMutation(locationsApi.remove, 'Local excluído', 'Erro ao excluir local');
}
