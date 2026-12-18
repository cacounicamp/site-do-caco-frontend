import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragMoveEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import type { ExamType } from '../../api/examsApi';
import { useDeleteExamType, useExamTypes, useReorderExamTypes } from '../../hooks/useExams';
import { ExamTypeChip, ExamTypeChipPreview } from './ExamTypeChip';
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
  // A ordem do arrasto: os tipos mudam de lugar enquanto se arrasta, e a ordem solta entra no mesmo
  // render em que o arrasto acaba (o cache avisa depois)
  const [order, setOrder] = useState<ExamType[] | null>(null);
  const [dragged, setDragged] = useState<ExamType | null>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const swapped = useRef<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    // No toque o mesmo gesto rola a tela: só vira arrasto depois de segurar
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const all = order ?? types.data ?? [];

  const handleDragStart = ({ active }: DragStartEvent) => {
    swapped.current = null;
    setDragged(all.find((type) => type.id === active.id) ?? null);
  };

  // Com larguras diferentes, o deslocamento calculado pela biblioteca não serve: a ordem é refeita
  // enquanto se arrasta e cada tipo anima do lugar antigo para o novo. O tipo arrastado toma o lugar
  // do tipo em que o seu centro entra. Sem nenhum tipo embaixo, vale a leitura da esquerda para a
  // direita e de cima para baixo
  const handleDragMove = ({ active }: DragMoveEvent) => {
    const moving = active.rect.current.translated;
    if (!moving || !groupRef.current) return;
    const x = moving.left + moving.width / 2;
    const y = moving.top + moving.height / 2;

    // O lugar de cada tipo vem do layout (offset), não da tela: durante a animação o retângulo na
    // tela ainda está a meio caminho, e a decisão oscilaria
    const group = groupRef.current.getBoundingClientRect();
    const others = Array.from(groupRef.current.querySelectorAll<HTMLElement>('[data-type-id]'))
      .filter((chip) => chip.dataset.typeId !== active.id)
      .map((chip) => {
        const left = group.left + chip.offsetLeft;
        const top = group.top + chip.offsetTop;
        return {
          id: chip.dataset.typeId,
          rect: { left, top, right: left + chip.offsetWidth, bottom: top + chip.offsetHeight },
        };
      });
    const hit = others.findIndex(({ rect }) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom);

    let position: number;
    if (hit === -1) {
      swapped.current = null;
      const passed = ({ rect }: (typeof others)[number]) =>
        rect.bottom <= y || (rect.top < y && (rect.left + rect.right) / 2 < x);
      const next = others.findIndex((other) => !passed(other));
      position = next === -1 ? others.length : next;
    } else {
      // Depois da troca o tipo trocado pode continuar sob o centro: só vale de novo ao sair e voltar
      if (others[hit].id === swapped.current) return;
      swapped.current = others[hit].id ?? null;
      const from = all.findIndex((type) => type.id === active.id);
      const target = all.findIndex((type) => type.id === others[hit].id);
      position = from > target ? hit : hit + 1;
    }

    const ids = others.map((other) => other.id);
    ids.splice(position, 0, String(active.id));
    if (ids.every((id, index) => id === all[index]?.id)) return;
    setOrder(ids.flatMap((id) => all.find((type) => type.id === id) ?? []));
  };

  const handleDragEnd = () => {
    setDragged(null);
    const changed = order?.some((type, index) => type.id !== types.data?.[index]?.id);
    if (!order || !changed) return setOrder(null);
    reorder.mutate(order, { onSettled: () => setOrder(null) });
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const { id } = deleting;
    remove.mutate(id, { onSuccess: () => value === id && onChange('') });
  };

  return (
    <div className="space-y-2">
      <DndContext
        autoScroll={false}
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          setDragged(null);
          setOrder(null);
        }}
      >
        <SortableContext items={all.map((type) => type.id)} strategy={() => null}>
          <div ref={groupRef} role="group" aria-labelledby={labelledBy} className="relative flex flex-wrap gap-3 p-1">
            {all.map((type) => (
              <ExamTypeChip
                key={type.id}
                type={type}
                selected={type.id === value}
                onSelect={() => onChange(type.id === value ? '' : type.id)}
                onEdit={() => setEditing(type)}
              />
            ))}
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="flex h-8 items-center justify-center gap-1 rounded-lg border-2 border-dashed border-input px-2.5 text-sm font-medium text-muted-foreground hover:border-primary hover:bg-muted hover:text-foreground"
            >
              <Plus size={14} /> Novo tipo
            </button>
          </div>
        </SortableContext>
        {/* Fora do diálogo: ele tem transform, e dentro dele o `fixed` da cópia deixaria de seguir o ponteiro */}
        {createPortal(
          <DragOverlay>
            {dragged && <ExamTypeChipPreview type={dragged} selected={dragged.id === value} />}
          </DragOverlay>,
          document.body,
        )}
      </DndContext>

      {types.isPending && <p className="text-sm text-muted-foreground">Carregando tipos...</p>}
      {types.error && !types.data && (
        <p role="alert" className="text-sm text-destructive">
          Erro ao carregar os tipos
        </p>
      )}

      {editing !== undefined && (
        <ExamTypeFormDialog
          type={editing ?? undefined}
          onClose={() => setEditing(undefined)}
          onSaved={(saved) => !editing && onChange(saved.id)}
          onDelete={
            editing
              ? () => {
                  setEditing(undefined);
                  setDeleting(editing);
                }
              : undefined
          }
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
