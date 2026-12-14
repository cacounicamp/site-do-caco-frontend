import { EmptyState } from '@/shared/components/EmptyState';
import { LoadError } from '@/shared/components/LoadError';
import { Spinner } from '@/shared/components/Spinner';
import type { Subject } from '../api/examsApi';
import { useExamSubjects, useSubjectSearch } from '../hooks/useExams';
import { groupSubjects } from '../utils/exams';

interface SubjectGridProps {
  /** O que está escrito no campo de busca. */
  search: string;
  onSelect: (subjectCode: string) => void;
}

function Tile({ subject, onSelect }: { subject: Subject; onSelect: SubjectGridProps['onSelect'] }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(subject.subjectCode)}
      className="flex h-full w-full flex-col items-start gap-1 rounded-xl border bg-card p-3 text-left hover:border-rainbow-blue-ink hover:bg-rainbow-blue-fill"
    >
      <span className="font-mono text-lg font-bold text-rainbow-blue-ink">{subject.subjectCode}</span>
      <span className="text-sm leading-snug">{subject.name}</span>
    </button>
  );
}

/** A entrada do banco: todas as disciplinas, separadas pelas letras do código. */
export function SubjectGrid({ search, onSelect }: SubjectGridProps) {
  const all = useExamSubjects();
  const found = useSubjectSearch(search);

  if (found.active) {
    if (found.loading) return <Spinner className="py-12" />;
    if (found.error) return <p role="alert">Erro ao buscar disciplinas</p>;
  } else {
    if (all.error && !all.data) return <LoadError message={all.error.message} onRetry={all.refetch} />;
    if (!all.data) return <Spinner className="py-12" />;
  }

  const groups = groupSubjects(found.active ? found.results : (all.data ?? []));

  if (groups.length === 0) {
    return (
      <EmptyState title="Nenhuma disciplina encontrada">
        {found.active ? 'Tente outro código ou nome.' : 'Ainda não há disciplinas cadastradas.'}
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map(([prefix, subjects]) => (
        <section key={prefix} aria-label={prefix} className="space-y-2">
          <h2 className="font-mono text-sm font-bold text-muted-foreground">{prefix}</h2>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {subjects.map((subject) => (
              <li key={subject.subjectCode}>
                <Tile subject={subject} onSelect={onSelect} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
