import { useState } from 'react';
import { ChevronDown, Pencil, Plus, Trash2, X } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { cn } from '@/shared/lib/utils';
import type { Professor } from '../../api/examsApi';
import { useDeleteProfessor, useProfessors } from '../../hooks/useExams';
import { ProfessorFormDialog } from './ProfessorFormDialog';

interface ProfessorComboboxProps {
  value: string;
  onChange: (id: string) => void;
  current?: Professor | null;
}

/** Escolhe o professor da prova, e permite cadastrar, renomear e excluir. `value` vazio: nenhum. */
export function ProfessorCombobox({ value, onChange, current }: ProfessorComboboxProps) {
  const professors = useProfessors();
  const remove = useDeleteProfessor();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  // undefined: fechado; null: criando; professor: editando
  const [editing, setEditing] = useState<Professor | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Professor | null>(null);

  const all = professors.data ?? [];
  const selected = all.find((p) => p.id === value) ?? (current?.id === value ? current : null);
  const filtered = all.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const openDialog = (setter: (professor: Professor | null) => void, professor: Professor | null) => {
    setOpen(false);
    setter(professor);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const { id } = deleting;
    remove.mutate(id, { onSuccess: () => value === id && onChange('') });
  };

  return (
    <>
      <div className="flex items-center gap-1">
        {/* modal: sem isso a lista não rola dentro do diálogo */}
        <Popover modal open={open} onOpenChange={setOpen}>
          <PopoverTrigger className="flex-1 flex items-center justify-between px-3 py-2 border border-input rounded-md text-sm bg-background hover:bg-accent">
            <span className={selected ? '' : 'text-muted-foreground'}>{selected?.name ?? 'Nenhume professorie'}</span>
            <ChevronDown size={14} className="text-muted-foreground" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] p-0">
            <div className="p-2 border-b space-y-2">
              <Input
                aria-label="Buscar professorie"
                placeholder="Buscar professorie..."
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
                <Plus size={15} /> Adicionar professorie
              </Button>
            </div>
            <ul className="max-h-40 overflow-y-auto py-1">
              {filtered.length === 0 && (
                <li className="px-3 py-2 text-sm text-muted-foreground text-center">
                  {professors.isPending
                    ? 'Carregando...'
                    : professors.error
                      ? 'Erro ao carregar'
                      : 'Nenhume professorie encontrade'}
                </li>
              )}
              {filtered.map((professor) => (
                <li
                  key={professor.id}
                  className={cn(
                    'flex items-center gap-1 px-2 hover:bg-accent',
                    value === professor.id && 'bg-accent font-medium',
                  )}
                >
                  <button
                    type="button"
                    aria-pressed={value === professor.id}
                    className="flex-1 truncate py-1.5 px-1 text-left text-sm"
                    onClick={() => {
                      onChange(value === professor.id ? '' : professor.id);
                      setOpen(false);
                    }}
                  >
                    {professor.name}
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    aria-label={`Editar ${professor.name}`}
                    onClick={() => openDialog(setEditing, professor)}
                  >
                    <Pencil size={15} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 hover:text-destructive"
                    aria-label={`Excluir ${professor.name}`}
                    onClick={() => openDialog(setDeleting, professor)}
                  >
                    <Trash2 size={15} />
                  </Button>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Remover professorie"
            className="p-1 rounded text-muted-foreground hover:bg-muted"
          >
            <X size={14} />
          </button>
        )}
      </div>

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
