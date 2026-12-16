import type { ReactNode } from 'react';
import { EmptyState } from '@/shared/components/EmptyState';
import { InfiniteSentinel } from '@/shared/components/InfiniteSentinel';
import { LoadError } from '@/shared/components/LoadError';
import { Pager } from '@/shared/components/Pager';
import { Spinner } from '@/shared/components/Spinner';
import type { usePendingItems, useReports } from '../../../hooks/useGallery';

interface PagedProps {
  list: ReturnType<typeof usePendingItems | typeof useReports>;
  page: number;
  onPageChange: (page: number) => void;
  empty: string;
  emptyDescription: string;
  children: ReactNode;
}

/** Carregando, erro, vazio e a paginação, iguais nas duas abas. */
export function Paged({ list, page, onPageChange, empty, emptyDescription, children }: PagedProps) {
  if (list.isPending) return <Spinner className="py-20" />;
  if (list.error) return <LoadError message={list.error.message} onRetry={list.refetch} />;
  if (list.items.length === 0) return <EmptyState title={empty}>{emptyDescription}</EmptyState>;

  return (
    <div className="space-y-6">
      {children}
      {list.scrolling ? (
        <InfiniteSentinel {...list.more} />
      ) : (
        <Pager page={page} totalPages={list.totalPages} disabled={list.isPlaceholderData} onChange={onPageChange} />
      )}
    </div>
  );
}
