import { site } from '@/config/site';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import type { ExamFilterValues } from '../api/examsApi';
import { ExamFilters } from '../components/ExamFilters';
import { PagedResults, ScrollResults } from '../components/ExamResults';
import { useExamFilterParams } from '../hooks/useExamFilterParams';

const NO_FILTERS: ExamFilterValues = { subjectCode: null, year: null, typeId: null, professor: null };

export function ExamBankPage() {
  usePageTitle('Banco de Provas');
  const isMobile = useMediaQuery('(max-width: 767px)');
  const { filters, page, setFilters, setPage } = useExamFilterParams();
  const filtered = Object.values(filters).some(Boolean);

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-4 text-3xl font-bold">Banco de Provas</h1>

        <ExamFilters filters={filters} onChange={setFilters} onClear={() => setFilters(NO_FILTERS)} />

        {isMobile ? (
          <ScrollResults filters={filters} filtered={filtered} />
        ) : (
          <PagedResults filters={filters} filtered={filtered} page={page} onPageChange={setPage} />
        )}

        <div className="mt-12 pt-8 border-t text-center">
          <a
            href={site.adicionarProvaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline"
          >
            Enviar uma prova
          </a>
        </div>
      </div>
    </div>
  );
}
