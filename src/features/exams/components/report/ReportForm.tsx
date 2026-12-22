import { useState, type FormEvent } from 'react';
import { ShieldAlert } from 'lucide-react';
import { FieldError } from '@/shared/components/form/FieldError';
import { Button } from '@/shared/ui/button';
import { ChoiceChips } from '@/shared/ui/choice-chips';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import type { Exam } from '../../api/examsApi';
import { useSubmitReport } from '../../hooks/useReports';
import {
  correctionChanges,
  describeExam,
  EXPLANATION_MAX,
  explanationProblem,
  REASONS,
  toReportInput,
  type ReportKind,
  type ReportReason,
} from '../../utils/report';
import { descriptionProblems, type ExamDescription } from '../../utils/submission';
import { ProfessorField, SubjectField, TypeField, YearField } from '../submission/ExamFields';

interface ReportFormProps {
  exam: Exam;
  kind: ReportKind;
  onBack: () => void;
  onSent: () => void;
  /** Avisa ao diálogo que há texto a perder. */
  onDirty: (dirty: boolean) => void;
}

/** Os campos de um pedido de remoção ou de correção, já com o que a prova tem hoje. */
export function ReportForm({ exam, kind, onBack, onSent, onDirty }: ReportFormProps) {
  const submit = useSubmitReport();
  const [original] = useState(() => describeExam(exam));
  const [edited, setEdited] = useState<ExamDescription>(original);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [explanation, setExplanation] = useState('');
  const [tried, setTried] = useState(false);

  const changes = correctionChanges(original, edited);
  const problems = {
    ...(kind === 'CORRECTION' ? descriptionProblems(edited, new Date().getFullYear()) : {}),
    ...(kind === 'REMOVAL' && !reason && { reason: 'Escolha o motivo' }),
    ...(kind === 'CORRECTION' &&
      Object.keys(changes).length === 0 && { changes: 'Mude pelo menos um campo, ou volte e escolha outra opção' }),
    ...(explanationProblem(explanation) && { explanation: explanationProblem(explanation) }),
  };
  const shown = tried ? problems : {};

  const set = <Key extends keyof ExamDescription>(key: Key) => {
    return (value: ExamDescription[Key]) => {
      onDirty(true);
      setEdited((current) => ({ ...current, [key]: value }));
    };
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (Object.keys(problems).length > 0) return;
    const what = kind === 'REMOVAL' ? ({ kind, reason: reason! } as const) : ({ kind, changes } as const);
    submit.mutate(toReportInput(exam.id, explanation, what), { onSuccess: onSent });
  };

  return (
    <form onSubmit={send} noValidate className="space-y-5">
      {kind === 'REMOVAL' ? (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">Por que ela não deveria estar aqui? *</legend>
          <ChoiceChips
            options={REASONS}
            value={reason ?? undefined}
            onChange={(value) => {
              onDirty(true);
              setReason(value);
            }}
          />
          <FieldError error={shown.reason ? { message: shown.reason } : undefined} />
          {reason === 'PERSONAL_DATA' && (
            <p className="flex gap-2 rounded-lg border border-primary/40 p-3 text-sm">
              <ShieldAlert className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              Não cole os dados pessoais na explicação.
            </p>
          )}
        </fieldset>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">Mexa só no que está errado. O resto fica como está.</p>
          <SubjectField modal value={edited.subject} onChange={set('subject')} error={shown.subject} />
          <TypeField value={edited.type} onChange={set('type')} error={shown.type} />
          <ProfessorField
            modal
            emptyLabel="Sem professorie"
            value={edited.professor}
            onChange={set('professor')}
            error={shown.professor}
          />
          <YearField
            placeholder="Deixe em branco se a prova não tem ano"
            value={edited.year}
            onChange={set('year')}
            error={shown.year}
          />
          <FieldError error={shown.changes ? { message: shown.changes } : undefined} />
        </>
      )}

      <div className="space-y-2">
        <Label htmlFor="report-explanation" className="flex items-baseline justify-between gap-3">
          Explique o problema *
          <span className="text-xs font-normal text-muted-foreground">
            {explanation.length}/{EXPLANATION_MAX}
          </span>
        </Label>
        <Textarea
          id="report-explanation"
          rows={4}
          maxLength={EXPLANATION_MAX}
          value={explanation}
          onChange={(e) => {
            onDirty(true);
            setExplanation(e.target.value);
          }}
        />
        <FieldError error={shown.explanation ? { message: shown.explanation } : undefined} />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onBack} disabled={submit.isPending}>
          Voltar
        </Button>
        <Button type="submit" disabled={submit.isPending}>
          {submit.isPending ? 'Enviando...' : 'Enviar denúncia'}
        </Button>
      </div>
    </form>
  );
}
