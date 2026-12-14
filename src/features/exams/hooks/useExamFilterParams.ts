import { useSearchParams } from 'react-router-dom';
import type { ExamFilterValues } from '../api/examsApi';

/**
 * Filtros e página ficam no endereço: voltar, recarregar e mandar o link funcionam. Trocar de
 * disciplina entra no histórico, para o "voltar" do navegador retornar à grade.
 */
export function useExamFilterParams() {
  const [params, setParams] = useSearchParams();
  const professorId = params.get('professor');

  const filters: ExamFilterValues = {
    subjectCode: params.get('disciplina'),
    year: Number(params.get('ano')) || null,
    typeId: params.get('tipo'),
    professor: professorId ? { id: professorId, name: params.get('nome') ?? '' } : null,
  };
  const page = Math.max(0, (Number(params.get('pagina')) || 1) - 1);

  const write = ({ subjectCode, year, typeId, professor }: ExamFilterValues, nextPage: number) => {
    const entries = {
      disciplina: subjectCode,
      ano: year ? String(year) : null,
      tipo: typeId,
      professor: professor?.id ?? null,
      nome: professor?.name ?? null,
      pagina: nextPage > 0 ? String(nextPage + 1) : null,
    };
    setParams(Object.fromEntries(Object.entries(entries).filter((entry): entry is [string, string] => !!entry[1])), {
      replace: subjectCode === filters.subjectCode,
    });
  };

  return {
    filters,
    page,
    setFilters: (next: ExamFilterValues) => write(next, 0),
    setPage: (next: number) => write(filters, next),
  };
}
