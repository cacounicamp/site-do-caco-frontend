import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Power, PowerOff, Trash2 } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import { cn } from '@/shared/lib/utils';
import type { BannerSummary } from '../api/bannersApi';

interface BannerItemProps {
  banner: BannerSummary;
  isActive: boolean;
  onEdit: (banner: BannerSummary) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

/** Miniatura com as ações sempre à vista. Só banners ativos podem ser arrastados. */
export function BannerItem({ banner, isActive, onEdit, onToggle, onDelete }: BannerItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: banner.id,
    disabled: !isActive,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn('overflow-hidden rounded-lg border bg-card', isDragging && 'opacity-50')}
    >
      <div
        {...(isActive ? { ...attributes, ...listeners } : {})}
        className={cn(
          'aspect-video bg-muted',
          isActive && 'cursor-grab select-none active:cursor-grabbing [-webkit-touch-callout:none]',
        )}
        onContextMenu={isActive ? (event) => event.preventDefault() : undefined}
      >
        {banner.imageUrl && (
          <img src={banner.imageUrl} alt={banner.title} draggable={false} className="h-full w-full object-contain" />
        )}
      </div>

      <div className="flex items-center gap-1 px-2 py-1">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">{banner.title}</p>
        <IconButton label={`Editar banner ${banner.title}`} onClick={() => onEdit(banner)}>
          <Pencil />
        </IconButton>
        <IconButton
          label={`${isActive ? 'Desativar' : 'Ativar'} banner ${banner.title}`}
          onClick={() => onToggle(banner.id)}
        >
          {isActive ? <PowerOff /> : <Power />}
        </IconButton>
        <IconButton
          label={`Excluir banner ${banner.title}`}
          className="text-destructive hover:text-destructive"
          onClick={() => onDelete(banner.id)}
        >
          <Trash2 />
        </IconButton>
      </div>
    </div>
  );
}
