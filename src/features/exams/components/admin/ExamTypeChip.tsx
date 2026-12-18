import type { CSSProperties, ReactNode, Ref } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import type { ExamType } from '../../api/examsApi';
import { examTypeStyle } from '../../labels';

interface ChipViewProps {
  type: ExamType;
  selected: boolean;
  grip: ReactNode;
  onSelect?: () => void;
  onEdit?: () => void;
  /** O lugar vazio que o tipo deixa enquanto é arrastado. */
  dimmed?: boolean;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

/** O tipo de prova na cor que ele tem no site. O nome escolhe; o lápis (só no escolhido) edita. */
function ChipView({ type, selected, grip, onSelect, onEdit, dimmed, style, ref }: ChipViewProps) {
  const { rgb, badge } = examTypeStyle(type);

  return (
    <div
      ref={ref}
      data-type-id={type.id}
      style={{
        ...style,
        // O escolhido usa a mesma borda, na cor do texto, igual para todos os tipos
        borderColor: selected ? undefined : `rgba(${rgb}, 0.25)`,
      }}
      className={cn(
        'flex h-8 max-w-full items-center rounded-lg border-2 text-sm font-bold',
        badge,
        selected && 'border-foreground',
        dimmed && 'opacity-30',
      )}
    >
      {grip}
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className="h-full min-w-0 truncate whitespace-nowrap px-1.5 leading-none last:pr-3"
      >
        {type.name}
      </button>
      {selected && (
        <button
          type="button"
          aria-label={`Editar ${type.name}`}
          onClick={onEdit}
          className="flex h-full items-center rounded-r-md pl-0.5 pr-1.5 opacity-70 hover:opacity-100"
        >
          <Pencil size={13} aria-hidden />
        </button>
      )}
    </div>
  );
}

const GRIP = 'flex h-full select-none items-center rounded-l-md px-1 opacity-40';

interface ExamTypeChipProps {
  type: ExamType;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
}

/** Tipo que se arrasta pela alça. */
export function ExamTypeChip({ type, selected, onSelect, onEdit }: ExamTypeChipProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: type.id,
    // A lista é reordenada durante o arrasto: cada tipo desliza do lugar antigo para o novo
    animateLayoutChanges: () => true,
  });

  return (
    <ChipView
      ref={setNodeRef}
      type={type}
      selected={selected}
      onSelect={onSelect}
      onEdit={onEdit}
      dimmed={isDragging}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      grip={
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          type="button"
          aria-label={`Mover ${type.name}`}
          onContextMenu={(event) => event.preventDefault()}
          className={cn(
            GRIP,
            'cursor-grab touch-none hover:opacity-80 active:cursor-grabbing [-webkit-touch-callout:none]',
          )}
        >
          <GripVertical size={14} aria-hidden />
        </button>
      }
    />
  );
}

/** A cópia que acompanha o dedo ou o mouse durante o arrasto. */
export function ExamTypeChipPreview({ type, selected }: { type: ExamType; selected: boolean }) {
  return (
    <div className="cursor-grabbing shadow-lg">
      <ChipView
        type={type}
        selected={selected}
        grip={
          <span className={GRIP}>
            <GripVertical size={14} aria-hidden />
          </span>
        }
      />
    </div>
  );
}
