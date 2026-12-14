import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Combobox } from '@/shared/ui/combobox';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import type { ExamType } from '../../api/examsApi';
import { useDeleteExamType, useExamTypes } from '../../hooks/useExams';
import { ExamTypeFormDialog } from './ExamTypeFormDialog';
import { OptionActions } from './OptionActions';

interface ExamTypeComboboxProps {
  id?: string;
  value: string;
  onChange: (id: string) => void;
  /** O tipo já salvo na prova, mostrado até a lista chegar. */
  current?: ExamType | null;
}

/** Escolhe o tipo da prova, e permite cadastrar, editar e excluir. `value` vazio: nenhum. */
export function ExamTypeCombobox({ id, value, onChange, current }: ExamTypeComboboxProps) {
  const types = useExamTypes();
  const remove = useDeleteExamType();
  const [search, setSearch] = useState('');
  // undefined: fechado; null: criando; tipo: editando
  const [editing, setEditing] = useState<ExamType | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<ExamType | null>(null);

  const all = types.data ?? [];
  const selected = all.find((t) => t.id === value) ?? (current?.id === value ? current : null);
  const filtered = all.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()));

  const confirmDelete = () => {
    if (!deleting) return;
    const { id: deletedId } = deleting;
    remove.mutate(deletedId, { onSuccess: () => value === deletedId && onChange('') });
  };

  return (
    <>
      <Combobox
        modal
        id={id}
        selected={selected}
        options={filtered}
        placeholder="Selecione o tipo"
        search={search}
        onSearchChange={setSearch}
        searchLabel="Buscar tipo"
        onSelect={(type) => onChange(type.id)}
        status={
          filtered.length > 0
            ? null
            : types.isPending
              ? 'Carregando...'
              : types.error
                ? 'Erro ao carregar'
                : 'Nenhum tipo encontrado'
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
            <Plus size={15} /> Adicionar tipo
          </Button>
        )}
        optionActions={(type, close) => (
          <OptionActions
            name={type.name}
            onEdit={() => {
              close();
              setEditing(type);
            }}
            onDelete={() => {
              close();
              setDeleting(type);
            }}
          />
        )}
      />

      {editing !== undefined && (
        <ExamTypeFormDialog
          type={editing ?? undefined}
          onClose={() => setEditing(undefined)}
          onSaved={(saved) => !editing && onChange(saved.id)}
        />
      )}

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(isOpen) => !isOpen && setDeleting(null)}
        onConfirm={confirmDelete}
        title="Excluir tipo de prova?"
        description={`"${deleting?.name}" será removido. Essa ação não pode ser desfeita.`}
      />
    </>
  );
}
