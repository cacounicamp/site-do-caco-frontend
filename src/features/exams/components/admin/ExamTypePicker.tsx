import { useState } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import type { ExamType } from '../../api/examsApi';
import { useDeleteExamType, useExamTypes, useReorderExamTypes } from '../../hooks/useExams';
import { ExamTypeChip } from './ExamTypeChip';
import { ExamTypeFormDialog } from './ExamTypeFormDialog';

interface ExamTypePickerProps {
  value: string;
  onChange: (id: string) => void;
  /** Aponta o rótulo do campo para o grupo de tipos. */
  labelledBy: string;
}

/**
 * Todos os tipos de prova à vista: toque para escolher, arraste para mudar a ordem em que aparecem
 * no site. Editar e excluir valem para o tipo escolhido. `value` vazio: nenhum.
 */
export function ExamTypePicker({ value, onChange, labelledBy }: ExamTypePickerProps) {
  const types = useExamTypes();
  const reorder = useReorderExamTypes();
  const remove = useDeleteExamType();
  // undefined: fechado; null: criando; tipo: editando
  const [editing, setEditing] = useState<ExamType | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<ExamType | null>(null);
  // A ordem solta precisa entrar no mesmo render em que o arrasto acaba; o cache avisa depois
  const [dropped, setDropped] = useState<ExamType[] | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    // No toque o mesmo gesto rola a tela: só vira arrasto depois de segurar
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    // Enter escolhe o tipo; só o espaço pega o tipo para mover
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
    }),
  );

  const all = dropped ?? types.data ?? [];
  const selected = all.find((type) => type.id === value);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = all.findIndex((type) => type.id === active.id);
    const to = all.findIndex((type) => type.id === over.id);
    if (from === -1 || to === -1) return;
    const reordered = arrayMove(all, from, to);
    setDropped(reordered);
    reorder.mutate(reordered, { onSettled: () => setDropped(null) });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const { id } = deleting;
    remove.mutate(id, { onSuccess: () => value === id && onChange('') });
  };

  return (
    <div className="space-y-3">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={all.map((type) => type.id)} strategy={rectSortingStrategy}>
          <div role="group" aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
            {all.map((type) => (
              <ExamTypeChip
                key={type.id}
                type={type}
                selected={type.id === value}
                onSelect={() => onChange(type.id === value ? '' : type.id)}
              />
            ))}
            <Button type="button" variant="outline" className="h-9 border-dashed" onClick={() => setEditing(null)}>
              <Plus size={15} /> Novo tipo
            </Button>
          </div>
        </SortableContext>
      </DndContext>

      {types.isPending && <p className="text-sm text-muted-foreground">Carregando tipos...</p>}
      {types.error && !types.data && (
        <p role="alert" className="text-sm text-destructive">
          Erro ao carregar os tipos
        </p>
      )}

      {all.length > 1 && (
        <p className="text-xs text-muted-foreground">
          Arraste um tipo para mudar a ordem. Na tela de toque, segure antes de arrastar.
        </p>
      )}

      {selected && (
        <div className="flex items-center gap-1 rounded-lg border bg-muted/40 py-1 pl-3 pr-1">
          <Check size={15} className="shrink-0 text-muted-foreground" />
          <p className="min-w-0 flex-1 truncate text-sm">
            Tipo escolhido: <span className="font-semibold">{selected.name}</span>
          </p>
          <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(selected)}>
            <Pencil size={15} /> Editar
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="hover:text-destructive"
            onClick={() => setDeleting(selected)}
          >
            <Trash2 size={15} /> Excluir
          </Button>
        </div>
      )}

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
    </div>
  );
}
