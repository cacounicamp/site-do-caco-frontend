import { useState, type ReactNode } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { cn } from '@/shared/lib/utils';
import type { ExamFilterValues } from '../api/examsApi';
import { useExamTypes, useExamYears } from '../hooks/useExams';
import { examTypeStyle } from '../labels';
import { ProfessorFilter } from './ProfessorFilter';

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
  /** O que fica à esquerda do botão de filtros. */
  children?: ReactNode;
}

/** Tipo de prova, ano e professorie. A disciplina é escolhida na grade. */
export function ExamFilters({ filters, onChange, children }: ExamFiltersProps) {
  const [open, setOpen] = useState(false);
  const years = useExamYears();
  const types = useExamTypes();
  const count = [filters.typeId, filters.year, filters.professor].filter(Boolean).length;
  const set =
    <Key extends keyof ExamFilterValues>(key: Key) =>
    (value: ExamFilterValues[Key]) =>
      onChange({ ...filters, [key]: value });

  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-end gap-2">
        {children}
        <IconButton
          label={count > 0 ? `Filtros (${count} em uso)` : 'Filtros'}
          variant={open || count > 0 ? 'default' : 'outline'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <SlidersHorizontal />
        </IconButton>
        {count > 0 && (
          <IconButton
            label="Limpar filtros"
            onClick={() => onChange({ ...filters, typeId: null, year: null, professor: null })}
          >
            <X />
          </IconButton>
        )}
      </div>

      {open && (
        <div className="space-y-6 divide-y rounded-xl border bg-card p-4 [&>*+*]:pt-6">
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
                    filters.typeId ? 'bg-muted text-muted-foreground' : 'bg-foreground text-background',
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
                      className="px-3 py-1 rounded-full text-xs font-semibold"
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
            <Section title="Professorie">
              <ProfessorFilter value={filters.professor} onChange={set('professor')} />
            </Section>
          </div>
        </div>
      )}
    </div>
  );
}
