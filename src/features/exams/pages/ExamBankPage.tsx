import { useState } from 'react';
import { site } from '@/config/site';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import type { ExamFilterValues } from '../api/examsApi';
import { ExamFilters } from '../components/ExamFilters';
import { PagedResults, ScrollResults } from '../components/ExamResults';

const NO_FILTERS: ExamFilterValues = { subjectCode: null, year: null, typeId: null, professor: null };

export function ExamBankPage() {
  usePageTitle('Banco de Provas');
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(0);
  const filtered = Object.values(filters).some(Boolean);

  const changeFilters = (next: ExamFilterValues) => {
    setFilters(next);
    setPage(0);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Banco de Provas</h1>
          <p className="text-muted-foreground">Acesse provas anteriores organizadas por disciplina, ano e tipo</p>
        </div>

        <ExamFilters filters={filters} onChange={changeFilters} onClear={() => changeFilters(NO_FILTERS)} />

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
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            Quer adicionar uma prova? Clique aqui
          </a>
        </div>
      </div>
    </div>
  );
}
