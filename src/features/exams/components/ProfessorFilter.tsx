import { useState, type ReactNode, type UIEvent } from 'react';
import { ChevronDown, Loader2, X } from 'lucide-react';
import { Input } from '@/shared/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { cn } from '@/shared/lib/utils';
import type { Professor } from '../api/examsApi';
import { useProfessorSearch } from '../hooks/useExams';

function Note({ children }: { children: ReactNode }) {
  return <li className="px-3 py-2 text-sm text-muted-foreground text-center">{children}</li>;
}

interface ProfessorFilterProps {
  value: Professor | null;
  onChange: (professor: Professor | null) => void;
}

function Results({
  search,
  value,
  onSelect,
}: {
  search: string;
  value: Professor | null;
  onSelect: ProfessorFilterProps['onChange'];
}) {
  const term = useDebouncedValue(search.trim());
  const professors = useProfessorSearch(term, true);
  const searching = term !== search.trim() || professors.isPending;

  const loadOnBottom = (e: UIEvent<HTMLUListElement>) => {
    const list = e.currentTarget;
    const atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 24;
    if (atBottom && professors.hasNextPage && !professors.isFetchingNextPage) professors.fetchNextPage();
  };

  return (
    <ul className="max-h-48 overflow-y-auto py-1" onScroll={loadOnBottom}>
      {searching ? (
        <Note>
          <Loader2 size={16} className="inline-block animate-spin" aria-label="Carregando" />
        </Note>
      ) : professors.error && !professors.data ? (
        <Note>Erro ao buscar professories</Note>
      ) : professors.data.length === 0 ? (
        <Note>Nenhume professorie encontrade</Note>
      ) : (
        professors.data.map((professor) => (
          <li key={professor.id}>
            <button
              type="button"
              aria-pressed={value?.id === professor.id}
              onClick={() => onSelect(value?.id === professor.id ? null : professor)}
              className={cn(
                'w-full px-3 py-2 text-sm text-left hover:bg-muted',
                value?.id === professor.id && 'bg-muted font-medium',
              )}
            >
              {professor.name}
            </button>
          </li>
        ))
      )}
      {professors.isFetchingNextPage && <Note>Carregando mais...</Note>}
    </ul>
  );
}

/** `value` é o professor ou `null`. */
export function ProfessorFilter({ value, onChange }: ProfessorFilterProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const select = (professor: Professor | null) => {
    onChange(professor);
    setOpen(false);
    setSearch('');
  };

  return (
    <div className="flex items-center gap-1">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="flex-1 flex items-center justify-between px-3 py-2 border rounded-lg text-sm bg-background hover:border-blue-500">
          <span className={value ? 'font-medium' : 'text-muted-foreground'}>
            {value?.name ?? 'Todos os professores'}
          </span>
          <ChevronDown size={14} className={cn('text-muted-foreground transition-transform', open && 'rotate-180')} />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
          <div className="p-2 border-b">
            <Input
              aria-label="Buscar professorie"
              placeholder="Buscar professorie..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8"
            />
          </div>
          <Results search={search} value={value} onSelect={select} />
        </PopoverContent>
      </Popover>
      {value && (
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label="Remover professorie"
          className="p-1 rounded text-muted-foreground hover:bg-muted"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
