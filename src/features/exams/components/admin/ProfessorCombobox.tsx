import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Combobox } from '@/shared/ui/combobox';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { matchesSearch } from '@/shared/utils/searchText';
import type { Professor } from '../../api/examsApi';
import { useDeleteProfessor, useProfessors } from '../../hooks/useExams';
import { ProfessorFormDialog } from './ProfessorFormDialog';
import { OptionActions } from './OptionActions';

interface ProfessorComboboxProps {
  value: string;
  onChange: (id: string) => void;
  current?: Professor | null;
}

/** Escolhe o professor da prova, e permite cadastrar, renomear e excluir. `value` vazio: nenhum. */
export function ProfessorCombobox({ value, onChange, current }: ProfessorComboboxProps) {
  const professors = useProfessors();
  const remove = useDeleteProfessor();
  const [search, setSearch] = useState('');
  // undefined: fechado; null: criando; professor: editando
  const [editing, setEditing] = useState<Professor | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Professor | null>(null);

  const all = professors.data ?? [];
  const selected = all.find((p) => p.id === value) ?? (current?.id === value ? current : null);
  const filtered = all.filter((p) => matchesSearch(p.name, search));

  const confirmDelete = () => {
    if (!deleting) return;
    const { id } = deleting;
    remove.mutate(id, { onSuccess: () => value === id && onChange('') });
  };

  return (
    <>
      <Combobox
        modal
        selected={selected}
        options={filtered}
        placeholder="Nenhume professorie"
        search={search}
        onSearchChange={setSearch}
        searchLabel="Buscar professorie"
        onSelect={(professor) => onChange(value === professor.id ? '' : professor.id)}
        onClear={() => onChange('')}
        clearLabel="Remover professorie"
        status={
          filtered.length > 0
            ? null
            : professors.isPending
              ? 'Carregando...'
              : professors.error
                ? 'Erro ao carregar'
                : 'Nenhume professorie encontrade'
        }
        action={(close) => (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => {
              close();
              setEditing(null);
            }}
          >
            <Plus size={15} /> Adicionar professorie
          </Button>
        )}
        optionActions={(professor, close) => (
          <OptionActions
            name={professor.name}
            onEdit={() => {
              close();
              setEditing(professor);
            }}
            onDelete={() => {
              close();
              setDeleting(professor);
            }}
          />
        )}
      />

      {editing !== undefined && (
        <ProfessorFormDialog
          professor={editing ?? undefined}
          onClose={() => setEditing(undefined)}
          onSaved={(saved) => !editing && onChange(saved.id)}
        />
      )}

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(isOpen) => !isOpen && setDeleting(null)}
        onConfirm={confirmDelete}
        title="Excluir professorie?"
        description={`"${deleting?.name}" será retirade de todas as provas. Essa ação não pode ser desfeita.`}
      />
    </>
  );
}
