import { useState } from 'react';
import { Button } from '@/shared/ui/button';
import { ChoiceChips } from '@/shared/ui/choice-chips';
import { Label } from '@/shared/ui/label';
import { Textarea } from '@/shared/ui/textarea';
import { useApplyCorrection } from '../../hooks/useReports';
import {
  applyProposal,
  describeReportedExam,
  RESPONSE_LIMIT,
  toClassification,
  type Report,
  type ReportedExam,
} from '../../utils/report';
import { descriptionProblems, type ExamDescription } from '../../utils/submission';
import { ProfessorField, SubjectField, TypeField, YearField } from '../submission/ExamFields';
import { SuggestionNotice } from './SuggestionNotice';

const CURRENT = 'current';

interface CorrectionSectionProps {
  exam: ReportedExam;
  /** Só as denúncias de correção. */
  reports: Report[];
  onApplied: () => void;
}

/**
 * Os valores finais da prova, de partida com a sugestão da denúncia mais antiga. O backend não herda nada:
 * o que sai daqui vale inteiro, e professorie ou ano vazios apagam o valor.
 */
export function CorrectionSection({ exam, reports, onApplied }: CorrectionSectionProps) {
  const apply = useApplyCorrection();
  const [base] = useState(() => describeReportedExam(exam));
  const [source, setSource] = useState<Report | null>(reports[0]);
  const [description, setDescription] = useState<ExamDescription>(() => applyProposal(base, reports[0]));
  const [response, setResponse] = useState('');
  const [tried, setTried] = useState(false);

  const problems = tried ? descriptionProblems(description, new Date().getFullYear()) : {};
  const proposed = source?.proposed;
  const by = source?.reporter?.name ?? 'quem denunciou';

  const set = <Key extends keyof ExamDescription>(key: Key) => {
    return (value: ExamDescription[Key]) => setDescription((current) => ({ ...current, [key]: value }));
  };

  const startFrom = (id: string) => {
    const report = reports.find((item) => item.id === id) ?? null;
    setSource(report);
    setDescription(applyProposal(base, report ?? { proposed: null }));
  };

  const submit = () => {
    setTried(true);
    if (Object.keys(descriptionProblems(description, new Date().getFullYear())).length > 0) return;
    apply.mutate(
      { examId: exam.id, classification: toClassification(description), response: response.trim() || undefined },
      { onSuccess: onApplied },
    );
  };

  return (
    <section className="space-y-4 rounded-lg border p-3">
      <h3 className="font-bold">Corrigir a prova</h3>

      {reports.length > 1 && (
        <div className="space-y-1">
          <p className="text-sm font-medium">Partir da sugestão de</p>
          <ChoiceChips
            size="sm"
            options={[
              ...reports.map((report): [string, string] => [report.id, report.reporter?.name ?? 'Sem nome']),
              [CURRENT, 'Prova como está'],
            ]}
            value={source?.id ?? CURRENT}
            onChange={(id) => startFrom(id)}
          />
        </div>
      )}
      <p className="text-sm text-muted-foreground">
        Confira todos os campos: o que sair daqui vale inteiro. Professorie ou ano em branco apagam o valor.
      </p>

      <SubjectField modal value={description.subject} onChange={set('subject')} error={problems.subject}>
        <SuggestionNotice
          choice={proposed?.subject ?? null}
          by={by}
          when="aplicar a correção"
          creating={
            description.subject?.kind === 'new'
              ? `${description.subject.code.trim().toUpperCase()} - ${description.subject.name.trim()}`
              : null
          }
          onUse={(code, label) =>
            // O parecido vem como "MC102 - Nome"
            set('subject')({ kind: 'existing', subjectCode: code, name: label.slice(code.length + 3) })
          }
        />
      </SubjectField>
      <TypeField value={description.type} onChange={set('type')} error={problems.type}>
        <SuggestionNotice
          choice={proposed?.type ?? null}
          by={by}
          when="aplicar a correção"
          creating={description.type?.kind === 'new' ? description.type.name.trim() : null}
          onUse={(id) => set('type')({ kind: 'existing', id })}
        />
      </TypeField>
      <ProfessorField
        modal
        emptyLabel="Sem professorie"
        value={description.professor}
        onChange={set('professor')}
        error={problems.professor}
      >
        <SuggestionNotice
          choice={proposed?.professor ?? null}
          by={by}
          when="aplicar a correção"
          creating={description.professor?.kind === 'new' ? description.professor.name.trim() : null}
          onUse={(id, name) => set('professor')({ kind: 'existing', professor: { id, name } })}
        />
      </ProfessorField>
      <YearField
        placeholder="Deixe em branco se a prova não tem ano"
        value={description.year}
        onChange={set('year')}
        error={problems.year}
      />

      <div className="space-y-2">
        <Label htmlFor="correction-response">Resposta para quem pediu a correção (opcional)</Label>
        <Textarea
          id="correction-response"
          rows={2}
          maxLength={RESPONSE_LIMIT}
          placeholder="Sem texto, vale “Correção aplicada.”"
          value={response}
          onChange={(e) => setResponse(e.target.value)}
        />
      </div>
      <Button type="button" className="w-full" disabled={apply.isPending} onClick={submit}>
        {apply.isPending ? 'Aplicando...' : 'Aplicar correção'}
      </Button>
    </section>
  );
}
