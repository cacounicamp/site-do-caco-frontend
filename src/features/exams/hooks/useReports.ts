import { useQuery } from '@tanstack/react-query';
import { useToastMutation } from '@/shared/hooks/useToastMutation';
import { reportsApi, type RemoveInput } from '../api/reportsApi';
import type { SubmitReportInput } from '../utils/report';
import type { ApproveInput } from '../utils/submission';
import { examKeys } from './useExams';

export const reportKeys = {
  mine: ['exams', 'reports', 'mine'] as const,
  queue: ['exams', 'reports', 'queue'] as const,
  count: ['exams', 'reports', 'queue', 'count'] as const,
};

/** As denúncias da pessoa. Só busca para quem está logade. */
export function useMyReports(enabled = true) {
  return useQuery({ queryKey: reportKeys.mine, queryFn: reportsApi.mine, enabled });
}

export function usePendingReportCount() {
  return useQuery({
    queryKey: reportKeys.count,
    queryFn: () => reportsApi.pending(0, 1),
    select: (page) => page.totalElements,
  });
}

export function useSubmitReport() {
  return useToastMutation({
    mutationFn: (input: SubmitReportInput) => reportsApi.submit(input),
    // O aviso de sucesso é o próprio diálogo
    success: () => null,
    failure: 'Não deu para enviar a denúncia',
    invalidate: [{ queryKey: reportKeys.mine }],
  });
}

export function useWithdrawReport() {
  return useToastMutation({
    mutationFn: reportsApi.withdraw,
    success: 'Denúncia retirada',
    failure: 'Erro ao retirar a denúncia',
    invalidate: [{ queryKey: reportKeys.mine }],
  });
}

const moderated = [{ queryKey: ['exams', 'reports'] }, { queryKey: examKeys.all }];

export function useApplyCorrection() {
  return useToastMutation({
    mutationFn: ({
      examId,
      classification,
      response,
    }: {
      examId: string;
      classification: ApproveInput;
      response?: string;
    }) => reportsApi.applyCorrection(examId, classification, response),
    success: 'Correção aplicada',
    failure: 'Erro ao corrigir a prova',
    invalidate: moderated,
  });
}

export function useRemoveReportedExam() {
  return useToastMutation({
    mutationFn: ({ examId, input }: { examId: string; input: RemoveInput }) => reportsApi.remove(examId, input),
    success: 'Prova removida',
    failure: 'Erro ao remover a prova',
    invalidate: moderated,
  });
}

export function useDismissReport() {
  return useToastMutation({
    mutationFn: ({ id, response }: { id: string; response: string }) => reportsApi.dismiss(id, response),
    success: 'Denúncia recusada',
    failure: 'Erro ao recusar a denúncia',
    invalidate: moderated,
  });
}
