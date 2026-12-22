import { useEffect, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react';
import { env } from '@/config/env';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { LoadError } from '@/shared/components/LoadError';
import { Spinner } from '@/shared/components/Spinner';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { ApiError } from '@/shared/lib/errors';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import { FileButton } from '@/shared/ui/file-picker';
import { useToast } from '@/shared/ui/use-toast';
import { submissionsApi } from '../../api/submissionsApi';
import { submissionKeys, useApproveSubmission, useRejectSubmission, useSubmission } from '../../hooks/useSubmissions';
import {
  descriptionProblems,
  fromSubmission,
  toApproval,
  type ExamDescription,
  type Submission,
} from '../../utils/submission';
import { addFiles, compressPhoto, filesProblem, SUBMISSION_ACCEPT } from '../../utils/submissionFiles';
import { hasDuplicates } from '../../utils/submissionLabels';
import { ProfessorField, SubjectField, TypeField, YearField } from '../submission/ExamFields';

const CHECKLIST = [
  'Tem nome, RA, nota ou assinatura de alguém na página? Trocar o arquivo.',
  'É mesmo uma prova daquela disciplina?',
  'Já existe professorie, disciplina ou tipo parecido? Usar o existente.',
  'Nome novo está padronizado (sem “Prof.”, nome completo, maiúsculas certas)?',
  'Já existe essa prova no banco?',
];

/** O endereço vem relativo quando o backend não sabe o próprio endereço público. */
const fileAddress = (url: string) => new URL(url, new URL(env.apiBaseUrl, window.location.origin)).href;

/** Destaca o que precisa de atenção num campo: sugestão nova ou registro apagado depois do envio. */
function Attention({ choice, onUse }: { choice: Submission['professor']; onUse: (id: string, name: string) => void }) {
  if (!choice || (!choice.suggested && choice.name !== null)) return null;
  return (
    <div className="space-y-2 rounded-lg border border-amber-500 bg-amber-50 p-3 text-sm dark:bg-amber-950/40">
      <p className="font-semibold">
        {choice.suggested
          ? 'Sugestão de quem enviou: ainda não existe no banco.'
          : 'Apagado depois do envio: escolha outra opção.'}
      </p>
      {choice.similar.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span>Parecidos que já existem:</span>
          {choice.similar.map((match) => (
            <Button
              key={match.id}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onUse(match.id, match.name)}
            >
              Usar {match.name}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

function Duplicates({ submission }: { submission: Submission }) {
  if (!hasDuplicates(submission)) return null;
  const { identicalPending, identicalExamIds, sameDescriptionExamIds } = submission.duplicates;
  return (
    <div role="alert" className="flex gap-2 rounded-lg border border-destructive bg-destructive/5 p-3 text-sm">
      <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" aria-hidden />
      <ul className="space-y-1">
        {identicalPending > 0 && <li>Há {identicalPending} outro(s) envio(s) na fila com este mesmo arquivo.</li>}
        {identicalExamIds.length > 0 && <li>Este arquivo já foi publicado no banco.</li>}
        {sameDescriptionExamIds.length > 0 && <li>Já existe prova com a mesma disciplina, tipo, ano e professorie.</li>}
      </ul>
    </div>
  );
}

function ReviewForm({ submission, onClose }: { submission: Submission; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const approve = useApproveSubmission();
  const reject = useRejectSubmission();
  const [initial] = useState(() => fromSubmission(submission));
  const [description, setDescription] = useState<ExamDescription>(initial);
  const [tried, setTried] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [replacing, setReplacing] = useState<number | null>(null);

  const { confirmClose, release } = useUnsavedChanges(description !== initial);
  const problems = descriptionProblems(description);
  const shown = tried ? problems : {};
  const busy = approve.isPending || reject.isPending || replacing !== null;

  const set = <Key extends keyof ExamDescription>(key: Key) => {
    return (value: ExamDescription[Key]) => setDescription((current) => ({ ...current, [key]: value }));
  };

  const done = () => {
    release();
    onClose();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (Object.keys(problems).length > 0) return;
    approve.mutate({ id: submission.id, input: toApproval(description) }, { onSuccess: done });
  };

  const replace = async (chosen: File[]) => {
    const { files, rejected } = addFiles([], chosen);
    if (rejected) return toast({ title: rejected, variant: 'destructive' });
    setReplacing(0);
    try {
      const ready = await Promise.all(files.map(compressPhoto));
      const problem = filesProblem(ready);
      if (problem) throw new Error(problem);
      const data = new FormData();
      ready.forEach((file) => data.append('files', file));
      const updated = await submissionsApi.replaceFile(submission.id, data, setReplacing);
      queryClient.setQueryData(submissionKeys.detail(submission.id), updated);
      toast({ title: 'Arquivo trocado' });
    } catch (error) {
      const description = error instanceof Error ? error.message : undefined;
      toast({ title: 'Erro ao trocar o arquivo', description, variant: 'destructive' });
    } finally {
      setReplacing(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {/* Em aba nova: o servidor não deixa o arquivo abrir dentro da página */}
        <Button asChild>
          <a href={fileAddress(submission.fileUrl)} target="_blank" rel="noopener noreferrer">
            <ExternalLink /> Abrir o arquivo
          </a>
        </Button>
        <FileButton variant="outline" accept={SUBMISSION_ACCEPT} multiple onFiles={replace} disabled={busy}>
          <RefreshCw /> {replacing === null ? 'Trocar arquivo' : `Trocando: ${replacing}%`}
        </FileButton>
      </div>

      <div className="rounded-lg border bg-muted/40 p-3">
        <p className="mb-1 text-sm font-bold">Antes de aprovar</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          {CHECKLIST.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </div>

      <Duplicates submission={submission} />

      {submission.note && (
        <p className="rounded-lg border p-3 text-sm">
          <span className="font-semibold">Observação de quem enviou: </span>
          {submission.note}
        </p>
      )}

      <form onSubmit={submit} noValidate className="space-y-5">
        <SubjectField modal value={description.subject} onChange={set('subject')} error={shown.subject}>
          <Attention
            choice={submission.subject}
            onUse={(code, label) =>
              // O parecido vem como "MC102 - Nome"
              set('subject')({ kind: 'existing', subjectCode: code, name: label.slice(code.length + 3) })
            }
          />
        </SubjectField>
        <TypeField value={description.type} onChange={set('type')} error={shown.type}>
          <Attention choice={submission.type} onUse={(id) => set('type')({ kind: 'existing', id })} />
        </TypeField>
        <ProfessorField modal value={description.professor} onChange={set('professor')} error={shown.professor}>
          <Attention
            choice={submission.professor}
            onUse={(id, name) => set('professor')({ kind: 'existing', professor: { id, name } })}
          />
        </ProfessorField>
        <YearField value={description.year} onChange={set('year')} error={shown.year} />

        <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
          <Button
            type="button"
            variant="ghost"
            className="mr-auto text-destructive hover:text-destructive"
            disabled={busy}
            onClick={() => setRejecting(true)}
          >
            Recusar
          </Button>
          <Button type="button" variant="outline" onClick={() => confirmClose(onClose)} disabled={busy}>
            Fechar
          </Button>
          <Button type="submit" disabled={busy}>
            {approve.isPending ? 'Publicando...' : 'Aprovar e publicar'}
          </Button>
        </div>
      </form>

      <ConfirmDeleteDialog
        open={rejecting}
        onOpenChange={setRejecting}
        title="Recusar este envio?"
        description="O arquivo é apagado e não tem volta."
        confirmText="Recusar"
        onConfirm={() => reject.mutate(submission.id, { onSuccess: done })}
      />
    </div>
  );
}

/** Revisão de um envio. Monte só enquanto aberto. */
export function SubmissionReviewDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const submission = useSubmission(id);
  const queryClient = useQueryClient();
  const gone = submission.error instanceof ApiError && submission.error.status === 404;

  // Ao sair, por qualquer caminho, a fila é relida: outra pessoa pode ter tratado algum envio
  useEffect(() => () => void queryClient.invalidateQueries({ queryKey: submissionKeys.list }), [queryClient]);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Revisar envio</DialogTitle>
          <DialogDescription>Nada é publicado sem a sua aprovação.</DialogDescription>
        </DialogHeader>
        {gone ? (
          <p role="alert" className="text-sm">
            {submission.error?.message}
          </p>
        ) : submission.data ? (
          <ReviewForm submission={submission.data} onClose={onClose} />
        ) : submission.error ? (
          <LoadError message={submission.error.message} onRetry={submission.refetch} />
        ) : (
          <Spinner className="py-12" />
        )}
      </DialogContent>
    </Dialog>
  );
}
