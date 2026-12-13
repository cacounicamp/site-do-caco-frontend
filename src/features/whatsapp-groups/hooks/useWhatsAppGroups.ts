import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/shared/ui/use-toast';
import { COURSES } from '@/shared/utils/courses';
import { whatsappGroupsApi, type WhatsAppGroup, type WhatsAppGroupInput } from '../api/whatsappGroupsApi';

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
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast({ title: success });
      return queryClient.invalidateQueries({ queryKey: whatsappGroupKeys.all });
    },
    onError: (error) => {
      toast({ title: failure, description: error.message, variant: 'destructive' });
    },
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
