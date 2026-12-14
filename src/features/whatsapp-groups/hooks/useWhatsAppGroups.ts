import { useQuery } from '@tanstack/react-query';
import { COURSES } from '@/shared/utils/courses';
import { whatsappGroupsApi, type WhatsAppGroup, type WhatsAppGroupInput } from '../api/whatsappGroupsApi';
import { useToastMutation } from '@/shared/hooks/useToastMutation';

export const whatsappGroupKeys = { all: ['whatsapp-groups'] as const };

// Turmas mais novas primeiro
const byYearThenCourse = (a: WhatsAppGroup, b: WhatsAppGroup) =>
  b.entryYear - a.entryYear || COURSES[a.course].localeCompare(COURSES[b.course], 'pt-BR');

export function useWhatsAppGroups() {
  return useQuery({
    queryKey: whatsappGroupKeys.all,
    queryFn: whatsappGroupsApi.list,
    select: (groups) => [...groups].sort(byYearThenCourse),
  });
}

function useGroupMutation<T>(mutationFn: (variables: T) => Promise<unknown>, success: string, failure: string) {
  return useToastMutation({
    mutationFn,
    success,
    failure,
    invalidate: [{ queryKey: whatsappGroupKeys.all }],
  });
}

export function useSaveWhatsAppGroup() {
  return useGroupMutation(
    ({ id, input }: { id?: string; input: WhatsAppGroupInput }) =>
      id ? whatsappGroupsApi.update(id, input) : whatsappGroupsApi.create(input),
    'Grupo salvo',
    'Erro ao salvar grupo',
  );
}

export function useDeleteWhatsAppGroup() {
  return useGroupMutation(whatsappGroupsApi.remove, 'Grupo removido', 'Erro ao remover grupo');
}
