import { useState } from 'react';
import { ArrowLeft, Flag, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useIsMobile } from '@/shared/hooks/useMediaQuery';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { Button } from '@/shared/ui/button';
import { SearchInput } from '@/shared/ui/search-input';
import type { ExamFilterValues } from '../api/examsApi';
import { ExamFilters } from '../components/ExamFilters';
import { ExamCount, PagedResults, ScrollResults } from '../components/ExamResults';
import { SubjectGrid } from '../components/SubjectGrid';
import { useExamFilterParams } from '../hooks/useExamFilterParams';
import { useExamSubjects, useExamTotal } from '../hooks/useExams';

const NO_FILTERS: ExamFilterValues = { subjectCode: null, year: null, typeId: null, professor: null };

export function ExamBankPage() {
  const isMobile = useIsMobile();
  const { isAuthenticated } = useAuth();
  const { filters, page, setFilters, setPage } = useExamFilterParams();
  const [search, setSearch] = useState('');
  const subjects = useExamSubjects();
  const total = useExamTotal(NO_FILTERS);
  // Sem filtro nenhum, a página é a grade de disciplinas
  const filtered = Object.values(filters).some(Boolean);
  const subject = subjects.data?.find((item) => item.subjectCode === filters.subjectCode);
  const title = filters.subjectCode ?? 'Banco de Provas';
  usePageTitle(title);

  const pickSubject = (subjectCode: string) => {
    setSearch('');
    setFilters({ ...filters, subjectCode });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-4xl">
        {/* Enviar uma prova fica no alto, à direita, com ou sem filtro */}
        <div className="mb-4 flex items-center justify-between gap-3">
          {filtered ? (
            <button
              type="button"
              onClick={() => setFilters(NO_FILTERS)}
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" /> Disciplinas
            </button>
          ) : (
            <h1 className="text-3xl font-bold">{title}</h1>
          )}
          <Button asChild variant="outline" className="shrink-0 max-md:h-11">
            <Link to="/provas/enviar">
              <Upload /> Enviar prova
            </Link>
          </Button>
        </div>

        {/* Com filtro, o botão fica ao lado do título; sem filtro, ao lado da busca */}
        <ExamFilters filters={filters} onChange={setFilters}>
          {filtered ? (
            <div className="mr-auto min-w-0">
              <h1 className="text-3xl font-bold">{title}</h1>
              {subject && <p className="text-lg text-muted-foreground">{subject.name}</p>}
            </div>
          ) : (
            <SearchInput
              aria-label="Buscar disciplina"
              placeholder="Buscar disciplina por código ou nome..."
              value={search}
              onChange={setSearch}
              className="flex-1"
            />
          )}
        </ExamFilters>

        {!filtered ? (
          <>
            {/* A contagem à esquerda, o acesso discreto às denúncias à direita */}
            <div className="mb-4 flex min-h-6 items-center justify-between gap-3">
              {total.data !== undefined && total.data > 0 ? <ExamCount total={total.data} /> : <span />}
              {isAuthenticated && (
                <Link
                  to="/provas/denuncias"
                  className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground hover:text-primary"
                >
                  <Flag className="h-4 w-4" aria-hidden /> Minhas denúncias
                </Link>
              )}
            </div>
            <SubjectGrid search={search} onSelect={pickSubject} />
          </>
        ) : isMobile ? (
          <ScrollResults filters={filters} filtered={filtered} />
        ) : (
          <PagedResults filters={filters} filtered={filtered} page={page} onPageChange={setPage} />
        )}
      </div>
    </div>
  );
}
