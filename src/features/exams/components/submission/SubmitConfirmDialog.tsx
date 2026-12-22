import { Loader2, Send } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { Progress } from '@/shared/ui/progress';
import { useExamTypes } from '../../hooks/useExams';
import type { ExamDescription } from '../../utils/submission';
import { isPdf } from '../../utils/submissionFiles';
import { PhotoThumb } from './PagesField';

interface SubmitConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  description: ExamDescription;
  files: File[];
  /** `null` enquanto não está enviando. */
  progress: number | null;
  error: string | null;
  onConfirm: () => void;
}

/** A última conferida: depois de enviar não há como desfazer. */
export function SubmitConfirmDialog({
  open,
  onOpenChange,
  description: { subject, type, professor, year },
  files,
  progress,
  error,
  onConfirm,
}: SubmitConfirmDialogProps) {
  const types = useExamTypes();
  const sending = progress !== null;

  const summary = [
    [
      'Disciplina',
      subject?.kind === 'existing'
        ? `${subject.subjectCode} - ${subject.name}`
        : subject && `${subject.code.toUpperCase()} - ${subject.name} (nova)`,
    ],
    [
      'Tipo',
      type?.kind === 'existing' ? types.data?.find((item) => item.id === type.id)?.name : type && `${type.name} (novo)`,
    ],
    ['Professorie', professor?.kind === 'existing' ? professor.professor.name : (professor?.name ?? 'Não sei')],
    ['Ano', year || 'Desconhecido'],
    ['Arquivo', isPdf(files[0] ?? { type: '' }) ? files[0].name : `${files.length} foto(s), nesta ordem`],
  ];

  return (
    <Dialog open={open} onOpenChange={(next) => !sending && onOpenChange(next)}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enviar esta prova?</DialogTitle>
          <DialogDescription>Não dá para desfazer. Confira se seu nome, RA e nota não aparecem.</DialogDescription>
        </DialogHeader>

        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          {summary.map(([label, text]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 break-words font-semibold">{text}</dd>
            </div>
          ))}
        </dl>

        {files.length > 0 && !isPdf(files[0]) && (
          <ul className="flex gap-2 overflow-x-auto pb-1">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="shrink-0">
                <PhotoThumb
                  file={file}
                  label={`Página ${index + 1}`}
                  className="h-28 w-20 rounded-md border bg-muted object-contain"
                />
              </li>
            ))}
          </ul>
        )}

        {sending && (
          <div className="space-y-1" role="status">
            <Progress value={progress} />
            <p className="text-center text-xs text-muted-foreground">
              {progress === 0 ? 'Preparando...' : progress < 100 ? `Enviando: ${progress}%` : 'Quase lá...'}
            </p>
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sending}>
            Voltar
          </Button>
          <Button onClick={onConfirm} disabled={sending}>
            {sending ? <Loader2 className="animate-spin" /> : <Send />}
            {sending ? 'Enviando...' : 'Enviar'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
