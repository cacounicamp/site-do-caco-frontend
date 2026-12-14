import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Tooltip } from '@/shared/ui/tooltip';
import type { Subject } from '../api/examsApi';
import { groupSubjects, subjectPrefix } from '../utils/exams';

// Uma cor por grupo de prefixo
const GROUP_COLORS = [
  '37, 99, 235',
  '5, 150, 105',
  '124, 58, 237',
  '225, 29, 72',
  '245, 158, 11',
  '8, 145, 178',
  '219, 39, 119',
  '79, 70, 229',
  '13, 148, 136',
  '234, 88, 12',
];

// E uma paleta maior para as disciplinas do grupo aberto
const SUBJECT_COLORS = [
  '37, 99, 235',
  '219, 39, 119',
  '5, 150, 105',
  '245, 158, 11',
  '124, 58, 237',
  '8, 145, 178',
  '220, 38, 38',
  '13, 148, 136',
  '79, 70, 229',
  '234, 88, 12',
  '22, 163, 74',
  '225, 29, 72',
  '14, 165, 233',
  '202, 138, 4',
  '147, 51, 234',
  '20, 184, 166',
  '249, 115, 22',
  '59, 130, 246',
  '168, 85, 247',
  '16, 185, 129',
];

const pillStyle = (rgb: string, active: boolean, alpha = 0.15) =>
  active
    ? { backgroundColor: `rgb(${rgb})`, color: 'white' }
    : { backgroundColor: `rgba(${rgb}, ${alpha})`, color: `rgb(${rgb})` };

interface SubjectFilterProps {
  subjects: Subject[];
  value: string | null;
  onChange: (subjectCode: string | null) => void;
}

/** Escolha por botões: primeiro o prefixo (MC, MA...), depois a disciplina. `value` é o código ou `null`. */
export function SubjectFilter({ subjects, value, onChange }: SubjectFilterProps) {
  const [expanded, setExpanded] = useState(() => (value ? subjectPrefix(value) : null));
  const groups = groupSubjects(subjects);
  const index = groups.findIndex(([prefix]) => prefix === expanded);
  const rgb = GROUP_COLORS[index % GROUP_COLORS.length];
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={!value}
          onClick={() => {
            onChange(null);
            setExpanded(null);
          }}
          className={cn(
            'px-3 py-1 rounded-full text-xs font-semibold',
            value ? 'bg-muted text-muted-foreground' : 'bg-foreground text-background shadow-sm',
          )}
        >
          Todas
        </button>

        {groups.map(([prefix, items], i) => (
          <button
            key={prefix}
            type="button"
            aria-expanded={expanded === prefix}
            onClick={() => setExpanded(expanded === prefix ? null : prefix)}
            className="px-3 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1"
            style={pillStyle(
              GROUP_COLORS[i % GROUP_COLORS.length],
              expanded === prefix || items.some((s) => s.subjectCode === value),
              0.12,
            )}
          >
            {prefix}
            <span className="text-[10px] opacity-70">{items.length}</span>
            <ChevronDown size={9} className={cn('', expanded === prefix && 'rotate-180')} />
          </button>
        ))}
      </div>

      {index >= 0 && (
        <div
          className="mt-3 p-3.5 rounded-xl flex flex-wrap gap-2"
          style={{ background: `rgba(${rgb}, 0.06)`, boxShadow: `inset 0 0 0 1px rgba(${rgb}, 0.18)` }}
        >
          {groups[index][1].map((subject, i) => {
            const selected = value === subject.subjectCode;
            return (
              <Tooltip key={subject.subjectCode} content={subject.name}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange(selected ? null : subject.subjectCode)}
                  className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold hover:shadow-md"
                  style={pillStyle(SUBJECT_COLORS[(index * 4 + i) % SUBJECT_COLORS.length], selected)}
                >
                  {subject.subjectCode}
                </button>
              </Tooltip>
            );
          })}
        </div>
      )}
    </div>
  );
}
