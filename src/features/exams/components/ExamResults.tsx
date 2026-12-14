import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EmptyState } from '@/shared/components/EmptyState';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/components/Spinner';
import type { ExamFilterValues } from '../api/examsApi';
import { useExamPage, useExamScroll } from '../hooks/useExams';
import { ExamRows } from './ExamRows';
import { LoadError } from '@/shared/components/LoadError';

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
      {pagination}
      <ExamRows exams={data.content} headings={!filters.subjectCode} />
      {pagination}
    </div>
  );
}

/** Celular: com filtro, carrega ao rolar; sem filtro, por botão (para o rodapé ser alcançável). */
export function ScrollResults({ filters, filtered }: ResultsProps) {
  const { data, error, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } = useExamScroll(filters);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const automatic = filtered && hasNextPage && !isFetchingNextPage;

  useEffect(() => {
    if (!automatic || !sentinelRef.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && fetchNextPage(), {
      rootMargin: '200px 0px',
    });
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [automatic, fetchNextPage]);

  if (error && !data) return <LoadError message={error.message} onRetry={refetch} />;
  if (!data) return <Spinner className="py-12" />;
  if (data.length === 0) return <Empty filtered={filtered} />;

  return (
    <>
      <ExamRows exams={data} headings={!filters.subjectCode} />
      <div ref={sentinelRef} className="h-8" aria-hidden />
      {isFetchingNextPage && <p className="text-center text-sm text-muted-foreground">Carregando mais provas...</p>}
      {!filtered && hasNextPage && (
        <div className="flex justify-center">
          <Button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
            Carregar mais
          </Button>
        </div>
      )}
      {!hasNextPage && <p className="text-center text-xs text-muted-foreground">Você chegou ao fim da lista.</p>}
    </>
  );
}
