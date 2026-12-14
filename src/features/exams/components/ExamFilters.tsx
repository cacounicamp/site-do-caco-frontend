import { useState, type ReactNode } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import { SearchInput } from '@/shared/ui/search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { cn } from '@/shared/lib/utils';
import type { ExamFilterValues } from '../api/examsApi';
import { useExamSubjects, useExamTypes, useExamYears, useSubjectSearch } from '../hooks/useExams';
import { examTypeStyle } from '../labels';
import { ProfessorFilter } from './ProfessorFilter';
import { SubjectFilter } from './SubjectFilter';

interface SearchResultsProps {
  found: ReturnType<typeof useSubjectSearch>;
  value: string | null;
  onSelect: (subjectCode: string) => void;
}

function SearchResults({ found, value, onSelect }: SearchResultsProps) {
  if (found.loading || found.error || found.results.length === 0) {
    return (
      <p role="status" className="mb-3 text-sm text-muted-foreground">
        {found.loading ? 'Buscando...' : found.error ? 'Erro ao buscar disciplinas' : 'Nenhuma disciplina encontrada'}
      </p>
    );
  }

  return (
    <ul className="mb-3 max-h-56 divide-y overflow-y-auto rounded-lg border bg-card">
      {found.results.map((subject) => {
        const selected = value === subject.subjectCode;
        return (
          <li key={subject.subjectCode}>
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(subject.subjectCode)}
              className={cn(
                'flex w-full items-baseline gap-3 px-3 py-2 text-left text-sm hover:bg-muted',
                selected && 'bg-muted',
              )}
            >
              <span className="shrink-0 font-mono font-semibold">{subject.subjectCode}</span>
              <span className="text-muted-foreground">{subject.name}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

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
  const [search, setSearch] = useState('');
  const found = useSubjectSearch(search);
  const subjects = useExamSubjects();
  const years = useExamYears();
  const types = useExamTypes();
  const count = Object.values(filters).filter(Boolean).length;
  const set =
    <Key extends keyof ExamFilterValues>(key: Key) =>
    (value: ExamFilterValues[Key]) =>
      onChange({ ...filters, [key]: value });

  const pickSubject = (code: string) => {
    set('subjectCode')(code);
    setSearch('');
  };

  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center gap-2">
        <SearchInput
          aria-label="Buscar disciplina"
          placeholder="Buscar disciplina por código ou nome..."
          value={search}
          onChange={setSearch}
          className="flex-1"
        />
        <IconButton
          label={count > 0 ? `Filtros (${count} em uso)` : 'Filtros'}
          variant={open || count > 0 ? 'default' : 'outline'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <SlidersHorizontal />
        </IconButton>
        {count > 0 && (
          <IconButton label="Limpar filtros" onClick={onClear}>
            <X />
          </IconButton>
        )}
      </div>

      {found.active && <SearchResults found={found} value={filters.subjectCode} onSelect={pickSubject} />}

      {open && (
        <div className="space-y-6 divide-y rounded-xl border bg-card p-4 [&>*+*]:pt-6">
          <Section title="Disciplina">
            {subjects.error && !subjects.data ? (
              <p role="alert" className="text-sm text-destructive">
                Erro ao carregar disciplinas
              </p>
            ) : (
              <SubjectFilter
                key={filters.subjectCode ?? ''}
                subjects={subjects.data ?? []}
                value={filters.subjectCode}
                onChange={set('subjectCode')}
              />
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
