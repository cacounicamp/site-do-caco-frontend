import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Combobox } from '@/shared/ui/combobox';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import type { Professor } from '../api/examsApi';
import { useProfessorSearch } from '../hooks/useExams';
import { NotListedButton } from './submission/NotListedButton';

interface ProfessorFilterProps {
  value: Professor | null;
  onChange: (professor: Professor | null) => void;
  /** Texto do botão sem ninguém escolhido. */
  placeholder?: string;
  /** Se vier, o fim da lista oferece sugerir um nome que não existe. Recebe o que foi buscado. */
  onNotListed?: (search: string) => void;
  modal?: boolean;
}

/** `value` é o professor ou `null`. */
export function ProfessorFilter({
  value,
  onChange,
  placeholder = 'Qualquer professorie',
  onNotListed,
  modal,
}: ProfessorFilterProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const term = useDebouncedValue(search.trim());
  const professors = useProfessorSearch(term, open);
  const searching = term !== search.trim() || professors.isPending;

  const status = searching ? (
    <Loader2 size={16} className="inline-block animate-spin" aria-label="Carregando" />
  ) : professors.error && !professors.data ? (
    'Erro ao buscar professories'
  ) : professors.data.length === 0 ? (
    'Nenhume professorie encontrade'
  ) : null;

  // A lista é paginada: o professor escolhido pode estar numa página que ainda não chegou. Sem busca,
  // ele fica no topo, para a lista abrir mostrando a escolha
  const found = professors.data ?? [];
  const options = value && !term ? [value, ...found.filter((professor) => professor.id !== value.id)] : found;

  const loadMore = () => {
    if (professors.hasNextPage && !professors.isFetchingNextPage) professors.fetchNextPage();
  };

  return (
    <Combobox
      selected={value}
      options={options}
      placeholder={placeholder}
      modal={modal}
      search={search}
      onSearchChange={setSearch}
      searchLabel="Buscar professorie"
      onSelect={(professor) => {
        onChange(value?.id === professor.id ? null : professor);
        setSearch('');
      }}
      onClear={() => onChange(null)}
      clearLabel="Remover professorie"
      status={status}
      footer={
        (professors.isFetchingNextPage || onNotListed) &&
        ((close: () => void) => (
          <>
            {professors.isFetchingNextPage && <p>Carregando mais...</p>}
            {onNotListed && (
              <NotListedButton
                onClick={() => {
                  close();
                  onNotListed(search.trim());
                }}
              />
            )}
          </>
        ))
      }
      onEndReached={loadMore}
      onOpenChange={setOpen}
    />
  );
}
