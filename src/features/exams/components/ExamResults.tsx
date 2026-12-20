import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EmptyState } from '@/shared/components/EmptyState';
import { InfiniteSentinel } from '@/shared/components/InfiniteSentinel';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/components/Spinner';
import type { ExamFilterValues } from '../api/examsApi';
import { useExamPage, useExamScroll } from '../hooks/useExams';
import { ExamRows } from './ExamRows';
import { LoadError } from '@/shared/components/LoadError';

/** Quantas provas foram encontradas. */
export function ExamCount({ total }: { total: number }) {
  return (
    <p className="text-sm text-muted-foreground" aria-live="polite">
      {total} {total === 1 ? 'prova encontrada' : 'provas encontradas'}
    </p>
  );
}

function Empty({ filtered }: { filtered: boolean }) {
  return (
    <EmptyState title="Nenhuma prova encontrada">
      {filtered ? 'Tente tirar algum filtro.' : 'Ainda não há provas cadastradas.'}
    </EmptyState>
  );
}

interface ResultsProps {
  filters: ExamFilterValues;
  /** Há algum filtro escolhido. */
  filtered: boolean;
}

interface PagedResultsProps extends ResultsProps {
  page: number;
  onPageChange: (page: number) => void;
}

/** Desktop: páginas com anterior e próxima. */
export function PagedResults({ filters, filtered, page, onPageChange }: PagedResultsProps) {
  const { data, error, isPlaceholderData, refetch } = useExamPage(filters, page);

  if (error && !data) return <LoadError message={error.message} onRetry={refetch} />;
  if (!data) return <Spinner className="py-12" />;
  if (data.content.length === 0) return <Empty filtered={filtered} />;

  const goTo = (next: number) => {
    window.scrollTo({ top: 0 });
    onPageChange(next);
  };

  const pagination = data.totalPages > 1 && (
    <nav aria-label="Páginas" className="flex items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground">
        Página {page + 1} de {data.totalPages}
      </span>
      <span className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => goTo(page - 1)} disabled={page === 0 || isPlaceholderData}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => goTo(page + 1)}
          disabled={page >= data.totalPages - 1 || isPlaceholderData}
        >
          Próxima <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </span>
    </nav>
  );

  return (
    <div className="space-y-6">
      <ExamCount total={data.totalElements} />
      {pagination}
      <ExamRows exams={data.content} headings={!filters.subjectCode} />
      {pagination}
    </div>
  );
}

/** Celular: carrega ao rolar. */
export function ScrollResults({ filters, filtered }: ResultsProps) {
  const { data, error, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage, refetch } =
    useExamScroll(filters);

  if (error && !data) return <LoadError message={error.message} onRetry={refetch} />;
  if (!data) return <Spinner className="py-12" />;
  if (data.exams.length === 0) return <Empty filtered={filtered} />;

  return (
    <div className="space-y-6">
      <ExamCount total={data.total} />
      <ExamRows exams={data.exams} headings={!filters.subjectCode} />
      <InfiniteSentinel
        hasMore={hasNextPage}
        loading={isFetchingNextPage}
        failed={isFetchNextPageError}
        onLoadMore={fetchNextPage}
      />
      {!hasNextPage && <p className="text-center text-xs text-muted-foreground">Você chegou ao fim da lista.</p>}
    </div>
  );
}
