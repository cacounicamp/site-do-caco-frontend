import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import {
  examsApi,
  type CreateExamInput,
  type ExamFilterValues,
  type ExamType,
  type Subject,
  type UpdateExamInput,
  type SaveExamTypeInput,
} from '../api/examsApi';
import { useToastMutation } from '@/shared/hooks/useToastMutation';
import { useToast } from '@/shared/ui/use-toast';

export const examKeys = {
  all: ['exams'] as const,
  search: (filters: ExamFilterValues) => ['exams', 'search', filters] as const,
  subjects: ['exams', 'subjects'] as const,
  subjectSearch: (term: string) => ['exams', 'subjectSearch', term] as const,
  years: ['exams', 'years'] as const,
  types: ['exams', 'types'] as const,
  professorSearch: (name: string) => ['exams', 'professors', name] as const,
  managed: ['exams', 'managed'] as const,
  managedSubjects: ['exams', 'managed', 'subjects'] as const,
  managedProfessors: ['exams', 'managed', 'professors'] as const,
};

// ---------- Público ----------

/** Uma página por vez (paginação do desktop). */
export function useExamPage(filters: ExamFilterValues, page: number) {
  return useQuery({
    queryKey: [...examKeys.search(filters), 'page', page],
    queryFn: () => examsApi.search(filters, page),
    placeholderData: keepPreviousData,
  });
}

/** Páginas acumuladas (rolagem do celular). */
export function useExamScroll(filters: ExamFilterValues) {
  return useInfiniteQuery({
    queryKey: [...examKeys.search(filters), 'scroll'],
    queryFn: ({ pageParam }) => examsApi.search(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.last ? undefined : lastPage.number + 1),
    select: (data) => ({ exams: data.pages.flatMap((page) => page.content), total: data.pages[0].totalElements }),
  });
}

/** Quantas provas há com esses filtros, sem baixar a lista: pede uma página de uma prova só. */
export function useExamTotal(filters: ExamFilterValues) {
  return useQuery({
    queryKey: [...examKeys.search(filters), 'total'],
    queryFn: () => examsApi.search(filters, 0, 1),
    select: (page) => page.totalElements,
  });
}

export function useExamSubjects() {
  return useQuery({ queryKey: examKeys.subjects, queryFn: examsApi.listSubjects });
}

export function useExamTypes() {
  return useQuery({
    queryKey: examKeys.types,
    queryFn: examsApi.listTypes,
    select: (types) => [...types].sort((a, b) => a.displayOrder - b.displayOrder || byName(a, b)),
  });
}

/** Busca disciplinas enquanto a pessoa digita. `active` é falso com o campo vazio. */
export function useSubjectSearch(search: string) {
  const typed = search.trim();
  const term = useDebouncedValue(typed);
  const query = useQuery({
    queryKey: examKeys.subjectSearch(term),
    queryFn: () => examsApi.searchSubjects(term),
    enabled: term !== '',
  });

  return {
    active: typed !== '',
    loading: typed !== term || query.isLoading,
    results: query.data ?? [],
    error: query.error,
  };
}

export function useExamYears() {
  return useQuery({
    queryKey: examKeys.years,
    queryFn: examsApi.listYears,
    select: (years) => [...years].sort((a, b) => b - a),
  });
}

export function useProfessorSearch(name: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: examKeys.professorSearch(name),
    queryFn: ({ pageParam }) => examsApi.searchProfessors(name, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.last ? undefined : lastPage.number + 1),
    select: (data) => data.pages.flatMap((page) => page.content),
    enabled,
  });
}

// ---------- Gerenciamento ----------

const byName = <T extends { name: string }>(a: T, b: T) => a.name.localeCompare(b.name, 'pt-BR');

export function useManagedSubjects() {
  return useQuery({
    queryKey: examKeys.managedSubjects,
    queryFn: examsApi.listManagedSubjects,
    select: (subjects) => [...subjects].sort((a, b) => a.subjectCode.localeCompare(b.subjectCode, 'pt-BR')),
  });
}

export function useManagedExams() {
  return useQuery({ queryKey: examKeys.managed, queryFn: examsApi.listManaged });
}

export function useProfessors() {
  return useQuery({
    queryKey: examKeys.managedProfessors,
    queryFn: examsApi.listProfessors,
    select: (professors) => [...professors].sort(byName),
  });
}

function useExamMutation<T, R>(mutationFn: (variables: T) => Promise<R>, success: string, failure: string) {
  return useToastMutation({
    mutationFn,
    success,
    failure,
    invalidate: [{ queryKey: examKeys.all }],
  });
}

export function useSaveExamType() {
  return useExamMutation(
    ({ id, input }: { id?: string; input: SaveExamTypeInput }) =>
      id ? examsApi.updateType(id, input) : examsApi.createType(input),
    'Tipo de prova salvo',
    'Erro ao salvar tipo de prova',
  );
}

/** Recebe todos os tipos já na nova ordem e a mostra antes da resposta do servidor. */
export function useReorderExamTypes() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (types: ExamType[]) => examsApi.reorderTypes(types.map((type) => type.id)),
    onMutate: async (types) => {
      await queryClient.cancelQueries({ queryKey: examKeys.types });
      const previous = queryClient.getQueryData<ExamType[]>(examKeys.types);
      queryClient.setQueryData<ExamType[]>(
        examKeys.types,
        types.map((type, index) => ({ ...type, displayOrder: index })),
      );
      return { previous };
    },
    onError: (error, _types, context) => {
      queryClient.setQueryData(examKeys.types, context?.previous);
      toast({ title: 'Erro ao reordenar', description: error.message, variant: 'destructive' });
    },
    // Os tipos aparecem também nas provas e nos filtros
    onSettled: () => queryClient.invalidateQueries({ queryKey: examKeys.all }),
  });
}

export function useDeleteExamType() {
  return useExamMutation(examsApi.removeType, 'Tipo de prova excluído', 'Erro ao excluir tipo de prova');
}

export function useCreateSubject() {
  return useExamMutation(
    (subject: Subject) => examsApi.createSubject(subject),
    'Disciplina criada',
    'Erro ao criar disciplina',
  );
}

export function useDeleteSubject() {
  return useExamMutation(examsApi.removeSubject, 'Disciplina e provas excluídas', 'Erro ao excluir disciplina');
}

export function useSaveExam() {
  return useExamMutation(
    (variables: { id: string; input: UpdateExamInput } | { id?: undefined; input: CreateExamInput }) =>
      variables.id !== undefined ? examsApi.update(variables.id, variables.input) : examsApi.create(variables.input),
    'Prova salva',
    'Erro ao salvar prova',
  );
}

export function useDeleteExam() {
  return useExamMutation(examsApi.remove, 'Prova excluída', 'Erro ao excluir prova');
}

export function useSaveProfessor() {
  return useExamMutation(
    ({ id, name }: { id?: string; name: string }) =>
      id ? examsApi.updateProfessor(id, name) : examsApi.createProfessor(name),
    'Professorie salvo',
    'Erro ao salvar professorie',
  );
}

export function useDeleteProfessor() {
  return useExamMutation(examsApi.removeProfessor, 'Professorie excluído', 'Erro ao excluir professorie');
}
