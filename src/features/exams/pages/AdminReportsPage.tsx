import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { BoredFrog } from '@/shared/components/BoredFrog';
import { EmptyState } from '@/shared/components/EmptyState';
import { InfiniteSentinel } from '@/shared/components/InfiniteSentinel';
import { LoadError } from '@/shared/components/LoadError';
import { Pager } from '@/shared/components/Pager';
import { Spinner } from '@/shared/components/Spinner';
import { useEditRoute } from '@/shared/hooks/useEditRoute';
import { usePagedList } from '@/shared/hooks/usePagedList';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { useCloseIfMissing } from '@/shared/hooks/useCloseIfMissing';
import { useRecord } from '@/shared/hooks/useRecord';
import { Badge } from '@/shared/ui/badge';
import { reportsApi } from '../api/reportsApi';
import { ExamAdminTabs } from '../components/admin/ExamAdminTabs';
import { ReportReviewDialog } from '../components/admin/ReportReviewDialog';
import { reportKeys } from '../hooks/useReports';
import { URGENT_REASONS, type ReportGroup } from '../utils/report';

function GroupCard({ group, onOpen }: { group: ReportGroup; onOpen: () => void }) {
  const { exam, reports } = group;
  const urgent = reports.some((report) => report.reason !== null && URGENT_REASONS.includes(report.reason));
  const corrections = reports.filter((report) => report.kind === 'CORRECTION').length;
  const removals = reports.length - corrections;

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex h-full w-full flex-col gap-1 rounded-xl border bg-card p-3 text-left hover:border-primary"
      >
        <span className="font-semibold">{exam?.title ?? reports[0]?.examTitle ?? 'Prova removida'}</span>
        <span className="text-sm text-muted-foreground">
          {exam ? `${exam.typeName} · ${exam.year ?? 'Desconhecido'}` : 'A prova já não existe'}
        </span>
        <span className="mt-auto flex flex-wrap items-center gap-2 pt-1 text-xs text-muted-foreground">
          {corrections > 0 && <Badge variant="secondary">{corrections} correção(ões)</Badge>}
          {removals > 0 && <Badge variant="secondary">{removals} remoção(ões)</Badge>}
          {urgent && (
            <Badge variant="destructive" className="gap-1">
              <AlertTriangle className="h-3 w-3" aria-hidden /> Dados pessoais
            </Badge>
          )}
        </span>
      </button>
    </li>
  );
}

export function AdminReportsPage() {
  usePageTitle('Denúncias de provas');
  const [page, setPage] = useState(0);
  const list = usePagedList(reportKeys.queue, (target) => reportsApi.pending(target), page);
  const review = useEditRoute('/admin/provas/denuncias', { overlay: true });
  const reviewed = useRecord(
    typeof review.editing === 'string' ? review.editing : null,
    list.items,
    (group) => group.examId,
  );

  useCloseIfMissing(reviewed.missing, review.close, 'Denúncia não encontrada');

  // Tratar a última denúncia da última página deixaria a tela vazia
  if (page > 0 && !list.isFetching && page >= list.totalPages) setPage(Math.max(0, list.totalPages - 1));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Banco de Provas</h1>
        <p className="text-muted-foreground">Uma entrada por prova, da denúncia mais antiga à mais nova.</p>
      </div>
      <ExamAdminTabs />

      {list.error ? (
        <LoadError message={`Erro ao carregar as denúncias: ${list.error.message}`} onRetry={list.refetch} />
      ) : list.isPending ? (
        <Spinner className="py-12" />
      ) : list.items.length === 0 ? (
        <EmptyState art={<BoredFrog />} title="Nenhuma denúncia">
          O brejo está quieto.
        </EmptyState>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {list.items.map((group) => (
              <GroupCard key={group.examId} group={group} onOpen={() => review.edit(group.examId)} />
            ))}
          </ul>
          {list.scrolling ? (
            <InfiniteSentinel {...list.more} />
          ) : (
            <Pager page={page} totalPages={list.totalPages} disabled={list.isPlaceholderData} onChange={setPage} />
          )}
        </>
      )}

      {reviewed.record && (
        <ReportReviewDialog key={reviewed.record.examId} group={reviewed.record} onClose={review.close} />
      )}
    </div>
  );
}
