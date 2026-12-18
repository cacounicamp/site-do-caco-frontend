import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Check } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import type { ExamType } from '../../api/examsApi';
import { examTypeStyle } from '../../labels';

interface ExamTypeChipProps {
  type: ExamType;
  selected: boolean;
  onSelect: () => void;
}

/** Um tipo de prova na cor que ele tem no site. O toque escolhe; o arrasto reordena. */
export function ExamTypeChip({ type, selected, onSelect }: ExamTypeChipProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: type.id });

  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        'flex h-9 cursor-grab select-none items-center gap-1.5 rounded-full px-4 text-sm font-bold active:cursor-grabbing [-webkit-touch-callout:none]',
        examTypeStyle(type).badge,
        selected && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
        isDragging && 'relative z-10 opacity-60',
      )}
    >
      {selected && <Check size={14} aria-hidden />}
      {type.name}
    </button>
  );
}
