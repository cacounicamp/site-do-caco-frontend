import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Combobox } from '@/shared/ui/combobox';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import type { Professor } from '../api/examsApi';
import { useProfessorSearch } from '../hooks/useExams';

interface ProfessorFilterProps {
  value: Professor | null;
  onChange: (professor: Professor | null) => void;
}

/** `value` é o professor ou `null`. */
export function ProfessorFilter({ value, onChange }: ProfessorFilterProps) {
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
      placeholder="Qualquer professorie"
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
      footer={professors.isFetchingNextPage ? 'Carregando mais...' : null}
      onEndReached={loadMore}
      onOpenChange={setOpen}
    />
  );
}
