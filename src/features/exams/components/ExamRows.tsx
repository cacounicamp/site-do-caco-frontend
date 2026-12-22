import { ExternalLink } from 'lucide-react';
import type { Exam } from '../api/examsApi';
import { examTypeStyle } from '../labels';
import { toExternalUrl } from '../utils/exams';

function ExamRow({ exam }: { exam: Exam }) {
  return (
    <a
      href={toExternalUrl(exam.fileUrl)}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-12 items-center gap-3 px-3 py-2 hover:bg-muted focus-visible:-outline-offset-2"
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
  );
}

/**
 * Provas em linhas, agrupadas por disciplina na ordem em que chegam. Sem `headings` quando a tela
 * já diz de qual disciplina são.
 */
export function ExamRows({ exams, headings = true }: { exams: Exam[]; headings?: boolean }) {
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
                <ExamRow exam={exam} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
