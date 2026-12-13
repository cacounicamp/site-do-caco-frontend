import { useQuery } from '@tanstack/react-query';
import { locationsApi, type LocationInput } from '../api/locationsApi';
import { useToastMutation } from '@/shared/hooks/useToastMutation';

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
  return useToastMutation({
    mutationFn,
    success,
    failure,
    // Os eventos mostram o nome do local
    invalidate: [{ queryKey: locationKeys.all }, { queryKey: ['events'] }],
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
