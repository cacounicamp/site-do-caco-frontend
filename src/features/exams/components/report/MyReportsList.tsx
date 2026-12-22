import { useState, type ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { LoadError } from '@/shared/components/LoadError';
import { Spinner } from '@/shared/components/Spinner';
import { cn } from '@/shared/lib/utils';
import { formatDate } from '@/shared/utils/dates';
import { Button } from '@/shared/ui/button';
import { useMyReports, useWithdrawReport } from '../../hooks/useReports';
import { KINDS, proposalLines, reasonLabel, STATUSES, type Report } from '../../utils/report';

function ReportCard({ report, onWithdraw }: { report: Report; onWithdraw: (report: Report) => void }) {
  const status = STATUSES[report.status];
  const proposal = proposalLines(report);

  return (
    <li className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold">{report.examTitle}</p>
          <p className="text-sm text-muted-foreground">
            {KINDS[report.kind].label}
            {report.reason && ` · ${reasonLabel(report.reason)}`} · {formatDate(report.createdAt)}
          </p>
        </div>
        <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-bold', status.style)}>{status.label}</span>
      </div>

      {proposal.length > 0 && (
        <ul className="rounded-lg bg-muted/50 p-2 text-sm">
          {proposal.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      <p className="whitespace-pre-line text-sm">{report.explanation}</p>

      {report.response && (
        <div className="rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm">
          <p className="font-semibold">Resposta da administração</p>
          <p className="whitespace-pre-line">{report.response}</p>
        </div>
      )}

      {report.status === 'OPEN' && (
        <Button variant="outline" size="sm" onClick={() => onWithdraw(report)}>
          <Trash2 /> Retirar denúncia
        </Button>
      )}
    </li>
  );
}

/** As denúncias da pessoa, da mais recente para a mais antiga, com a resposta de quem analisou. */
export function MyReportsList({ empty }: { empty: ReactNode }) {
  const reports = useMyReports();
  const withdraw = useWithdrawReport();
  const [withdrawing, setWithdrawing] = useState<Report | null>(null);

  if (reports.error) {
    return (
      <LoadError message={`Erro ao carregar suas denúncias: ${reports.error.message}`} onRetry={reports.refetch} />
    );
  }
  if (reports.isPending) return <Spinner className="py-12" />;
  if (reports.data.length === 0) return empty;

  return (
    <>
      <ul className="space-y-3">
        {reports.data.map((report) => (
          <ReportCard key={report.id} report={report} onWithdraw={setWithdrawing} />
        ))}
      </ul>
      <ConfirmDeleteDialog
        open={withdrawing !== null}
        onOpenChange={(open) => !open && setWithdrawing(null)}
        title="Retirar esta denúncia?"
        description="Ela deixa de ser analisada. Você pode denunciar de novo depois."
        confirmText="Retirar"
        onConfirm={() => withdrawing && withdraw.mutate(withdrawing.id)}
      />
    </>
  );
}
