import { useState } from 'react';
import { ExternalLink, Flag } from 'lucide-react';
import { useAuth } from '@/shared/hooks/useAuth';
import { IconButton } from '@/shared/ui/icon-button';
import type { Exam } from '../api/examsApi';
import { examTypeStyle } from '../labels';
import { toExternalUrl } from '../utils/exams';
import { ReportExamDialog } from './report/ReportExamDialog';

/** `onReport` só vem para quem está logade. */
function ExamRow({ exam, onReport }: { exam: Exam; onReport?: (exam: Exam) => void }) {
  return (
    <div className="flex items-center pr-1 hover:bg-muted">
      <a
        href={toExternalUrl(exam.fileUrl)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-12 min-w-0 flex-1 items-center gap-3 px-3 py-2 focus-visible:-outline-offset-2"
      >
        <span
          className={`min-w-16 shrink-0 rounded-full px-2.5 py-0.5 text-center text-xs font-bold ${examTypeStyle(exam.type).badge}`}
        >
          {exam.type.name}
        </span>
        <span className="font-mono text-sm font-semibold">
          {exam.year ?? <span className="font-sans font-normal text-muted-foreground">Desconhecido</span>}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm">{exam.professor?.name}</span>
        <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-label="Abrir em nova aba" />
      </a>
      {onReport && (
        <IconButton
          label={`Reportar problema na prova ${exam.type.name} ${exam.year ?? 'sem ano'}`}
          onClick={() => onReport(exam)}
        >
          <Flag />
        </IconButton>
      )}
    </div>
  );
}

/**
 * Provas em linhas, agrupadas por disciplina na ordem em que chegam. Sem `headings` quando a tela
 * já diz de qual disciplina são.
 */
export function ExamRows({ exams, headings = true }: { exams: Exam[]; headings?: boolean }) {
  const { isAuthenticated } = useAuth();
  const [reporting, setReporting] = useState<Exam | null>(null);
  const groups = new Map<string, Exam[]>();
  for (const exam of exams) {
    const code = exam.subject.subjectCode;
    groups.set(code, [...(groups.get(code) ?? []), exam]);
  }

  return (
    <div className="space-y-4">
      {[...groups].map(([code, items]) => (
        <section key={code} className="overflow-hidden rounded-xl border bg-card">
          {headings && (
            <h2 className="flex items-baseline gap-3 bg-rainbow-blue-fill px-3 py-2 font-bold text-rainbow-blue-ink">
              <span className="font-mono text-sm">{code}</span>
              {items[0].subject.name}
            </h2>
          )}
          <ul className="divide-y">
            {items.map((exam) => (
              <li key={exam.id}>
                <ExamRow exam={exam} onReport={isAuthenticated ? setReporting : undefined} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {reporting && <ReportExamDialog key={reporting.id} exam={reporting} onClose={() => setReporting(null)} />}
    </div>
  );
}
