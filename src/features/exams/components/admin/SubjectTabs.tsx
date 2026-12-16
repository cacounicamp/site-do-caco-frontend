import { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Tooltip } from '@/shared/ui/tooltip';
import { cn } from '@/shared/lib/utils';
import type { Subject } from '../../api/examsApi';
import { useSubjectSearch } from '../../hooks/useExams';
import { SubjectSearchInput } from '../SubjectSearchInput';

interface SubjectTabsProps {
  subjects: Subject[];
  selected?: Subject;
  onSelect: (subjectCode: string) => void;
  onAdd: () => void;
  onDelete: (subject: Subject) => void;
}

/** No celular, duas linhas que rolam juntas para o lado; em telas maiores, quebra em várias. */
export function SubjectTabs({ subjects, selected, onSelect, onAdd, onDelete }: SubjectTabsProps) {
  const [search, setSearch] = useState('');
  const found = useSubjectSearch(search);
  const activeRef = useRef<HTMLLIElement>(null);
  const selectedCode = selected?.subjectCode;
  const visible = found.active ? found.results : subjects;

  // A escolhida (nova, ou achada pela busca) não pode ficar escondida fora da linha
  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }, [selectedCode, found.active]);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <SubjectSearchInput value={search} onChange={setSearch} />
        <Button type="button" variant="outline" onClick={onAdd} className="border-2 border-dashed">
          <Plus size={16} /> Adicionar Matéria
        </Button>
      </div>

      {found.active && (found.loading || found.error || found.results.length === 0) ? (
        <p role="status" className="py-1.5 text-sm text-muted-foreground">
          {found.loading ? 'Buscando...' : found.error ? 'Erro ao buscar disciplinas' : 'Nenhuma disciplina encontrada'}
        </p>
      ) : (
        <ul
          className={cn(
            'grid grid-flow-col justify-start gap-2 overflow-x-auto pb-2 md:flex md:flex-wrap md:overflow-visible md:pb-0',
            visible.length > 4 && 'grid-rows-2',
          )}
        >
          {visible.map((subject) => {
            const active = selectedCode === subject.subjectCode;
            return (
              <li
                key={subject.subjectCode}
                ref={active ? activeRef : undefined}
                className={cn(
                  'flex shrink-0 items-center justify-self-start rounded-full',
                  active ? 'bg-info text-info-foreground' : 'bg-muted hover:bg-muted/70',
                )}
              >
                <Tooltip content={subject.name}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelect(subject.subjectCode)}
                    className={cn('flex items-center gap-2 py-2 pl-4 text-sm', active ? 'pr-1.5' : 'pr-4')}
                  >
                    <span className="font-mono font-semibold">{subject.subjectCode}</span>
                    {/* Na busca o nome aparece, para dar para ver o que foi encontrado */}
                    {found.active && <span className="max-w-[12rem] truncate">{subject.name}</span>}
                  </button>
                </Tooltip>
                {active && (
                  <button
                    type="button"
                    aria-label={`Excluir disciplina ${subject.subjectCode}`}
                    onClick={() => onDelete(subject)}
                    className="py-2 pl-1 pr-3 opacity-70 hover:opacity-100"
                  >
                    <X size={14} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
