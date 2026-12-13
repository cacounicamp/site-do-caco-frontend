import { useState, type ReactNode } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { cn } from '@/shared/lib/utils';
import type { ExamFilterValues } from '../api/examsApi';
import { useExamSubjects, useExamTypes, useExamYears } from '../hooks/useExams';
import { examTypeStyle } from '../labels';
import { ProfessorFilter } from './ProfessorFilter';
import { SubjectFilter } from './SubjectFilter';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">{title}</p>
      {children}
    </div>
  );
}

interface ExamFiltersProps {
  filters: ExamFilterValues;
  onChange: (filters: ExamFilterValues) => void;
  onClear: () => void;
}

/** `filters`: `{ subjectCode, year, typeId, professor }`, com `null` onde não há filtro. */
export function ExamFilters({ filters, onChange, onClear }: ExamFiltersProps) {
  const [open, setOpen] = useState(false);
  const subjects = useExamSubjects();
  const years = useExamYears();
  const types = useExamTypes();
  const count = Object.values(filters).filter(Boolean).length;
  const set =
    <Key extends keyof ExamFilterValues>(key: Key) =>
    (value: ExamFilterValues[Key]) =>
      onChange({ ...filters, [key]: value });

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all',
            open ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-background hover:border-blue-500',
          )}
        >
          <SlidersHorizontal size={15} />
          Filtros
          {count > 0 && (
            <span
              className={cn(
                'min-w-[18px] h-[18px] text-[11px] font-bold rounded-full flex items-center justify-center px-1',
                open ? 'bg-white text-blue-600' : 'bg-blue-600 text-white',
              )}
            >
              {count}
            </span>
          )}
          <ChevronDown size={14} className={cn('transition-transform', open && 'rotate-180')} />
        </button>

        {count > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-destructive border-2 border-destructive/30 hover:bg-destructive/10"
          >
            <X size={13} />
            Limpar filtros
          </button>
        )}
      </div>

      {open && (
        <div className="rounded-2xl border bg-card p-5 md:p-6 shadow-sm space-y-6 divide-y [&>*+*]:pt-6">
          <Section title="Disciplina">
            {subjects.error && !subjects.data ? (
              <p role="alert" className="text-sm text-destructive">
                Erro ao carregar disciplinas
              </p>
            ) : (
              <SubjectFilter subjects={subjects.data ?? []} value={filters.subjectCode} onChange={set('subjectCode')} />
            )}
          </Section>

          <Section title="Tipo de prova">
            {types.error && !types.data ? (
              <p role="alert" className="text-sm text-destructive">
                Erro ao carregar os tipos de prova
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={!filters.typeId}
                  onClick={() => set('typeId')(null)}
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-semibold',
                    filters.typeId
                      ? 'bg-muted text-muted-foreground'
                      : 'bg-gray-700 dark:bg-gray-200 text-white dark:text-gray-800',
                  )}
                >
                  Todos
                </button>
                {types.data?.map((type) => {
                  const { rgb } = examTypeStyle(type);
                  const selected = filters.typeId === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => set('typeId')(type.id)}
                      className="px-3 py-1 rounded-full text-xs font-semibold transition-all hover:scale-105"
                      style={
                        selected
                          ? { backgroundColor: `rgb(${rgb})`, color: 'white' }
                          : { backgroundColor: `rgba(${rgb}, 0.15)`, color: `rgb(${rgb})` }
                      }
                    >
                      {type.name}
                    </button>
                  );
                })}
              </div>
            )}
          </Section>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Section title="Ano">
              <Select
                value={filters.year ? String(filters.year) : 'all'}
                onValueChange={(value) => set('year')(value === 'all' ? null : Number(value))}
              >
                <SelectTrigger aria-label="Ano">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os anos</SelectItem>
                  {years.data?.map((year) => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Section>
            <Section title="Professor">
              <ProfessorFilter value={filters.professor} onChange={set('professor')} />
            </Section>
          </div>
        </div>
      )}
    </div>
  );
}
