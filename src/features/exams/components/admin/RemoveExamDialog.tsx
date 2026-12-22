import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Label } from '@/shared/ui/label';
import { Switch } from '@/shared/ui/switch';
import { Textarea } from '@/shared/ui/textarea';
import { useRemoveReportedExam } from '../../hooks/useReports';
import { BLOCKING_REASONS, RESPONSE_LIMIT, type Report, type ReportedExam } from '../../utils/report';

interface RemoveExamDialogProps {
  exam: ReportedExam;
  reports: Report[];
  onClose: () => void;
  onRemoved: () => void;
}

/** A última conferida: apaga a prova e o arquivo, sem volta, e fecha todas as denúncias dela. */
export function RemoveExamDialog({ exam, reports, onClose, onRemoved }: RemoveExamDialogProps) {
  const remove = useRemoveReportedExam();
  const [blockFile, setBlockFile] = useState(() =>
    reports.some((report) => report.reason !== null && BLOCKING_REASONS.includes(report.reason)),
  );
  const [response, setResponse] = useState('');

  return (
    <Dialog open onOpenChange={(open) => !open && !remove.isPending && onClose()}>
      <DialogContent className="w-[calc(100%-1.5rem)] p-5">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle>Remover esta prova?</DialogTitle>
          <DialogDescription>
            “{exam.title}” e o arquivo dela serão apagados, sem volta. Todas as denúncias abertas dela serão fechadas.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-start gap-3">
          <Switch id="block-file" checked={blockFile} onCheckedChange={setBlockFile} />
          <Label htmlFor="block-file" className="space-y-1 font-normal">
            <span className="block font-semibold">Impedir que este arquivo seja enviado de novo</span>
            <span className="block text-xs text-muted-foreground">
              Marque só se o arquivo original não puder voltar.
            </span>
          </Label>
        </div>

        <div className="space-y-2">
          <Label htmlFor="remove-response">Resposta para quem denunciou (opcional)</Label>
          <Textarea
            id="remove-response"
            rows={2}
            maxLength={RESPONSE_LIMIT}
            placeholder="Sem texto, vale “A prova foi removida.”"
            value={response}
            onChange={(e) => setResponse(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={remove.isPending}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            disabled={remove.isPending}
            onClick={() =>
              remove.mutate(
                { examId: exam.id, input: { blockFile, response: response.trim() || undefined } },
                { onSuccess: onRemoved },
              )
            }
          >
            {remove.isPending ? 'Removendo...' : 'Remover prova'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
