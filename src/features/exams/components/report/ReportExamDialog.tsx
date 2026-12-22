import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import type { Exam } from '../../api/examsApi';
import { useMyReports } from '../../hooks/useReports';
import { KINDS, type ReportKind } from '../../utils/report';
import { ReportForm } from './ReportForm';

const KIND_ORDER: ReportKind[] = ['CORRECTION', 'REMOVAL'];

/** Monte com uma `key` por prova: o texto não passa de uma denúncia para outra. */
export function ReportExamDialog({ exam, onClose }: { exam: Exam; onClose: () => void }) {
  const mine = useMyReports();
  const [kind, setKind] = useState<ReportKind | null>(null);
  const [dirty, setDirty] = useState(false);
  const [sent, setSent] = useState(false);
  const { confirmClose, release } = useUnsavedChanges(dirty && !sent);

  // Uma denúncia aberta por prova e tipo: o backend recusa a repetida
  const alreadyOpen = (candidate: ReportKind) =>
    mine.data?.some((report) => report.examId === exam.id && report.kind === candidate && report.status === 'OPEN');

  const close = () => {
    release();
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && confirmClose(close)}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-y-auto p-5 sm:max-w-lg">
        {sent ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <CheckCircle2 className="h-12 w-12 text-primary" aria-hidden />
            <DialogTitle>Recebido!</DialogTitle>
            <DialogDescription>
              Um admin vai analisar e você verá a resposta em{' '}
              <Link to="/provas/denuncias" className="font-semibold text-primary underline" onClick={close}>
                Minhas denúncias
              </Link>
              .
            </DialogDescription>
            <Button onClick={close}>Fechar</Button>
          </div>
        ) : (
          <>
            <DialogHeader className="pr-8 text-left">
              <DialogTitle>Reportar problema</DialogTitle>
              <DialogDescription>
                {exam.subject.subjectCode} · {exam.type.name} · {exam.year ?? 'Desconhecido'}
              </DialogDescription>
            </DialogHeader>

            {kind ? (
              <ReportForm
                exam={exam}
                kind={kind}
                onBack={() => setKind(null)}
                onDirty={setDirty}
                onSent={() => {
                  release();
                  setSent(true);
                }}
              />
            ) : (
              <ul className="space-y-2">
                {KIND_ORDER.map((option) => (
                  <li key={option}>
                    <Button
                      variant="outline"
                      className="h-auto min-h-14 w-full justify-between gap-3 whitespace-normal py-3 text-left"
                      disabled={alreadyOpen(option)}
                      onClick={() => setKind(option)}
                    >
                      <span>
                        <span className="block font-semibold">{KINDS[option].choice}</span>
                        {alreadyOpen(option) && (
                          <span className="block text-xs font-normal text-muted-foreground">
                            Você já denunciou isto. Veja em Minhas denúncias.
                          </span>
                        )}
                      </span>
                      <ChevronRight aria-hidden />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
