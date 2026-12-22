import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { formatDate } from '@/shared/utils/dates';
import { Button } from '@/shared/ui/button';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { useDismissReport } from '../../hooks/useReports';
import { KINDS, proposalLines, reasonLabel, RESPONSE_LIMIT, URGENT_REASONS, type Report } from '../../utils/report';

interface ReportItemProps {
  report: Report;
  /** Depois de recusada: o diálogo decide se ainda há o que mostrar. */
  onDismissed: () => void;
}

/** Uma denúncia, com quem a fez (só admins veem) e a recusa com resposta obrigatória. */
export function ReportItem({ report, onDismissed }: ReportItemProps) {
  const dismiss = useDismissReport();
  const [responding, setResponding] = useState(false);
  const [response, setResponse] = useState('');
  const urgent = report.reason !== null && URGENT_REASONS.includes(report.reason);
  const proposal = proposalLines(report);

  return (
    <li className={cn('space-y-2 rounded-lg border p-3 text-sm', urgent && 'border-destructive bg-destructive/5')}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <p className="font-semibold">
          {report.reporter?.name}
          <span className="font-normal text-muted-foreground"> · {report.reporter?.email}</span>
        </p>
        <span className="text-xs text-muted-foreground">{formatDate(report.createdAt)}</span>
      </div>

      <p className="flex flex-wrap items-center gap-2 font-semibold">
        {urgent && <AlertTriangle className="h-4 w-4 text-destructive" aria-hidden />}
        {KINDS[report.kind].label}
        {report.reason && <span className="font-normal">· {reasonLabel(report.reason)}</span>}
      </p>
      {urgent && <p className="font-semibold text-destructive">A prova está pública agora com dados pessoais.</p>}

      {proposal.length > 0 && (
        <ul className="rounded-md bg-muted/60 p-2">
          {proposal.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      <p className="whitespace-pre-line">{report.explanation}</p>

      {responding ? (
        <div className="space-y-2 border-t pt-2">
          <Label htmlFor={`dismiss-${report.id}`}>Por que não foi aceita? Quem denunciou vai ler.</Label>
          <Textarea
            id={`dismiss-${report.id}`}
            rows={3}
            maxLength={RESPONSE_LIMIT}
            placeholder="Ex.: A classificação está correta, conferimos com o PDF"
            value={response}
            onChange={(e) => setResponse(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setResponding(false)}>
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!response.trim() || dismiss.isPending}
              onClick={() => dismiss.mutate({ id: report.id, response: response.trim() }, { onSuccess: onDismissed })}
            >
              Recusar denúncia
            </Button>
          </div>
        </div>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => setResponding(true)}>
          Recusar…
        </Button>
      )}
    </li>
  );
}
