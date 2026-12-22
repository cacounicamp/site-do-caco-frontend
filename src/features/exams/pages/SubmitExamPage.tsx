import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Send, ShieldAlert } from 'lucide-react';
import { ArtPlaceholder } from '@/shared/components/ArtPlaceholder';
import { EmptyState } from '@/shared/components/EmptyState';
import { FieldError } from '@/shared/components/form/FieldError';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { Button } from '@/shared/ui/button';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { submissionsApi } from '../api/submissionsApi';
import { ProfessorField, SubjectField, TypeField, YearField } from '../components/submission/ExamFields';
import { PagesField } from '../components/submission/PagesField';
import { SubmitConfirmDialog } from '../components/submission/SubmitConfirmDialog';
import {
  descriptionProblems,
  EMPTY_DESCRIPTION,
  NOTE_LIMIT,
  toSubmissionForm,
  type ExamDescription,
} from '../utils/submission';
import { compressPhoto, filesProblem } from '../utils/submissionFiles';

const WARNINGS = [
  'Cubra ou corte seu nome, RA e nota. Não conseguimos fazer isso por você.',
  'O envio é anônimo: você não vai conseguir acompanhar nem apagar depois.',
  'Só envie provas e listas. Um admin revisa antes de publicar.',
];

const newDescription = (): ExamDescription => ({ ...EMPTY_DESCRIPTION, year: String(new Date().getFullYear()) });

/**
 * Envio anônimo de uma prova. Nada daqui vai para o `localStorage`: um rascunho salvo ligaria a
 * pessoa à prova.
 */
export function SubmitExamPage() {
  usePageTitle('Enviar prova');
  const queryClient = useQueryClient();
  // O mais comum é enviar uma prova do ano corrente
  const [initial, setInitial] = useState(newDescription);
  const [description, setDescription] = useState(initial);
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState('');
  /** Só depois da primeira tentativa os campos vazios são apontados. */
  const [tried, setTried] = useState(false);
  const [confirming, setConfirming] = useState(false);
  /** `null`: parado; número: porcentagem enviada. */
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const dirty = !sent && (files.length > 0 || note !== '' || description !== initial);
  useUnsavedChanges(dirty);

  const problems = descriptionProblems(description);
  // As fotos ainda vão ser reduzidas: o tamanho delas só é conferido depois
  const filesMissing = files.length === 0 ? filesProblem(files) : null;
  const shown = tried ? problems : {};

  const set = <Key extends keyof ExamDescription>(key: Key) => {
    return (value: ExamDescription[Key]) => setDescription((current) => ({ ...current, [key]: value }));
  };

  const review = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    setError(null);
    if (!filesMissing && Object.keys(problems).length === 0) setConfirming(true);
  };

  const send = async () => {
    setError(null);
    setProgress(0);
    try {
      const ready = await Promise.all(files.map(compressPhoto));
      const tooBig = filesProblem(ready);
      if (tooBig) throw new Error(tooBig);
      await submissionsApi.submit(toSubmissionForm(description, ready, note), setProgress);
      setSent(true);
      setConfirming(false);
      window.scrollTo({ top: 0 });
      // Só quem é admin tem a fila em cache
      queryClient.removeQueries({ queryKey: ['exams', 'submissions'] });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não deu para enviar.');
    } finally {
      setProgress(null);
    }
  };

  const reset = () => {
    const fresh = newDescription();
    setInitial(fresh);
    setDescription(fresh);
    setFiles([]);
    setNote('');
    setTried(false);
    setSent(false);
  };

  if (sent) {
    return (
      <EmptyState
        as="h1"
        className="min-h-[60vh] justify-center"
        art={<ArtPlaceholder className="h-40 w-40" />}
        title="Recebido!"
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" onClick={reset}>
              Enviar outra
            </Button>
            <Button asChild>
              <Link to="/provas">Voltar ao banco</Link>
            </Button>
          </div>
        }
      >
        Vai aparecer no banco depois da revisão.
      </EmptyState>
    );
  }

  return (
    <div className="container py-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Link to="/provas" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" /> Banco de Provas
          </Link>
          <h1 className="mt-2 text-3xl font-bold">Enviar prova</h1>
        </div>

        <div className="rounded-xl border-2 border-primary/40 bg-card p-4">
          <p className="mb-2 flex items-center gap-2 font-bold">
            <ShieldAlert className="h-5 w-5 text-primary" aria-hidden /> Antes de enviar
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {WARNINGS.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </div>

        <form onSubmit={review} noValidate className="space-y-6 rounded-xl border bg-card p-4 sm:p-6">
          <div className="space-y-2">
            <p className="text-sm font-medium">Arquivo da prova *</p>
            <PagesField files={files} onChange={setFiles} />
            <FieldError error={tried && filesMissing ? { message: filesMissing } : undefined} />
          </div>

          <SubjectField value={description.subject} onChange={set('subject')} error={shown.subject} />
          <TypeField value={description.type} onChange={set('type')} error={shown.type} />
          <ProfessorField value={description.professor} onChange={set('professor')} error={shown.professor} />
          <YearField value={description.year} onChange={set('year')} error={shown.year} />

          <div className="space-y-2">
            <Label htmlFor="exam-note" className="flex items-baseline justify-between gap-3">
              Observação (opcional)
              <span className="text-xs font-normal text-muted-foreground">
                {note.length}/{NOTE_LIMIT}
              </span>
            </Label>
            <Textarea
              id="exam-note"
              placeholder="Algo que ajude quem vai revisar"
              maxLength={NOTE_LIMIT}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {tried && (filesMissing || Object.keys(problems).length > 0) && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              Confira os campos marcados acima.
            </p>
          )}
          <Button type="submit" size="lg" className="h-12 w-full">
            <Send /> Revisar e enviar
          </Button>
        </form>
      </div>

      <SubmitConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        description={description}
        files={files}
        progress={progress}
        error={error}
        onConfirm={send}
      />
    </div>
  );
}
