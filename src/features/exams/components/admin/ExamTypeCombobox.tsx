import { useState } from 'react';
import { ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { cn } from '@/shared/lib/utils';
import type { ExamType } from '../../api/examsApi';
import { useDeleteExamType, useExamTypes } from '../../hooks/useExams';
import { ExamTypeFormDialog } from './ExamTypeFormDialog';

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
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  // undefined: fechado; null: criando; tipo: editando
  const [editing, setEditing] = useState<ExamType | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<ExamType | null>(null);

  const all = types.data ?? [];
  const selected = all.find((t) => t.id === value) ?? (current?.id === value ? current : null);
  const filtered = all.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()));

  const openDialog = (setter: (type: ExamType | null) => void, type: ExamType | null) => {
    setOpen(false);
    setter(type);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const { id: deletedId } = deleting;
    remove.mutate(deletedId, { onSuccess: () => value === deletedId && onChange('') });
  };

  return (
    <>
      {/* modal: sem isso a lista não rola dentro do diálogo */}
      <Popover modal open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id={id}
          className="w-full flex items-center justify-between px-3 py-2 border border-input rounded-md text-sm bg-background hover:bg-accent"
        >
          <span className={selected ? '' : 'text-muted-foreground'}>{selected?.name ?? 'Selecione o tipo'}</span>
          <ChevronDown size={14} className="text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
          <div className="p-2 border-b space-y-2">
            <Input
              aria-label="Buscar tipo"
              placeholder="Buscar tipo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => openDialog(setEditing, null)}
            >
              <Plus size={15} /> Adicionar tipo
            </Button>
          </div>
          <ul className="max-h-40 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground text-center">
                {types.isPending ? 'Carregando...' : types.error ? 'Erro ao carregar' : 'Nenhum tipo encontrado'}
              </li>
            )}
            {filtered.map((type) => (
              <li
                key={type.id}
                className={cn(
                  'flex items-center gap-1 px-2 hover:bg-accent',
                  value === type.id && 'bg-accent font-medium',
                )}
              >
                <button
                  type="button"
                  aria-pressed={value === type.id}
                  className="flex-1 truncate py-1.5 px-1 text-left text-sm"
                  onClick={() => {
                    onChange(type.id);
                    setOpen(false);
                  }}
                >
                  {type.name}
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  aria-label={`Editar ${type.name}`}
                  onClick={() => openDialog(setEditing, type)}
                >
                  <Pencil size={15} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 hover:text-destructive"
                  aria-label={`Excluir ${type.name}`}
                  onClick={() => openDialog(setDeleting, type)}
                >
                  <Trash2 size={15} />
                </Button>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>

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
