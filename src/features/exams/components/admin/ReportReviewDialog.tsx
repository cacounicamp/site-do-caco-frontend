import { useState } from 'react';
import { ExternalLink, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { toExternalUrl } from '../../utils/exams';
import type { ReportGroup } from '../../utils/report';
import { CorrectionSection } from './CorrectionSection';
import { RemoveExamDialog } from './RemoveExamDialog';
import { ReportItem } from './ReportItem';

const CHECKLIST = [
  'Abri o PDF? A classificação sugerida bate com o que está escrito nele?',
  'Já existe professorie, disciplina ou tipo parecido? Usar o existente.',
  'Nome novo está padronizado (sem “Prof.”, nome completo, maiúsculas certas)?',
  'Em dados pessoais: hoje não dá para trocar o arquivo de uma prova publicada. A saída é remover e pedir que reenviem (marque “impedir envio” só se o arquivo original não puder voltar).',
];

interface ReportReviewDialogProps {
  group: ReportGroup;
  onClose: () => void;
}

/** Tudo o que pediram sobre uma prova, e o que o admin pode fazer com ela. Monte com `key` por prova. */
export function ReportReviewDialog({ group, onClose }: ReportReviewDialogProps) {
  const { exam, reports } = group;
  const [removing, setRemoving] = useState(false);
  const corrections = reports.filter((report) => report.kind === 'CORRECTION');

  /** Fecha o diálogo quando o que foi tratado era tudo o que restava. */
  const closeIfNothingLeft = (left: number) => left === 0 && onClose();

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] gap-4 overflow-y-auto p-4 sm:max-w-2xl sm:p-5">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle>{exam?.title ?? 'Prova removida'}</DialogTitle>
          <DialogDescription>
            {exam
              ? `${exam.subjectCode} - ${exam.subjectName} · ${exam.typeName} · ${exam.year ?? 'Desconhecido'} · ${exam.professorName ?? 'Sem professorie'}`
              : 'Esta prova não existe mais. As denúncias só podem ser recusadas, com uma resposta.'}
          </DialogDescription>
        </DialogHeader>

        {exam && (
          <>
            <Button asChild variant="outline" className="w-fit">
              <a href={toExternalUrl(exam.fileUrl)} target="_blank" rel="noopener noreferrer">
                <ExternalLink /> Abrir o PDF
              </a>
            </Button>
            <div className="rounded-lg border bg-muted/40 p-3">
              <p className="mb-1 text-sm font-bold">Antes de decidir</p>
              <ol className="list-decimal space-y-1 pl-5 text-sm">
                {CHECKLIST.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </div>
          </>
        )}

        <section className="space-y-2">
          <h3 className="font-bold">Denúncias ({reports.length})</h3>
          <ul className="space-y-2">
            {reports.map((report) => (
              <ReportItem key={report.id} report={report} onDismissed={() => closeIfNothingLeft(reports.length - 1)} />
            ))}
          </ul>
        </section>

        {exam && corrections.length > 0 && (
          <CorrectionSection
            key={exam.id}
            exam={exam}
            reports={corrections}
            onApplied={() => closeIfNothingLeft(reports.length - corrections.length)}
          />
        )}

        {exam && (
          <Button
            variant="outline"
            className="w-fit text-destructive hover:text-destructive"
            onClick={() => setRemoving(true)}
          >
            <Trash2 /> Remover a prova…
          </Button>
        )}
        {exam && removing && (
          <RemoveExamDialog exam={exam} reports={reports} onClose={() => setRemoving(false)} onRemoved={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}
