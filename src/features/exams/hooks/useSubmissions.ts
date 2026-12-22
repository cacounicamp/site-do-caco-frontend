import { useQuery } from '@tanstack/react-query';
import { useToastMutation } from '@/shared/hooks/useToastMutation';
import { submissionsApi } from '../api/submissionsApi';
import type { ApproveInput } from '../utils/submission';
import { examKeys } from './useExams';

export const submissionKeys = {
  list: ['exams', 'submissions'] as const,
  count: ['exams', 'submissions', 'count'] as const,
  // Fora de `exams`: ao aprovar, a lista é buscada de novo, mas o envio que acabou de sair não
  detail: (id: string) => ['exam-submission', id] as const,
};

export function usePendingSubmissionCount() {
  return useQuery({
    queryKey: submissionKeys.count,
    queryFn: () => submissionsApi.list(0, 1),
    select: (page) => page.totalElements,
  });
}

export function useSubmission(id: string) {
  return useQuery({
    queryKey: submissionKeys.detail(id),
    queryFn: () => submissionsApi.get(id),
    staleTime: 0,
    // O endereço do arquivo vale uma hora
    refetchInterval: 45 * 60_000,
  });
}

export function useApproveSubmission() {
  return useToastMutation({
    mutationFn: ({ id, input }: { id: string; input: ApproveInput }) => submissionsApi.approve(id, input),
    success: 'Prova publicada',
    failure: 'Erro ao aprovar',
    invalidate: [{ queryKey: examKeys.all }],
  });
}

export function useRejectSubmission() {
  return useToastMutation({
    mutationFn: submissionsApi.reject,
    success: 'Envio recusado',
    failure: 'Erro ao recusar',
    invalidate: [{ queryKey: examKeys.all }],
  });
}
