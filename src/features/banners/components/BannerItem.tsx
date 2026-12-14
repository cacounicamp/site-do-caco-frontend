import type { ReactNode } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Edit, Power, PowerOff, Trash2 } from 'lucide-react';
import { Tooltip } from '@/shared/ui/tooltip';
import { cn } from '@/shared/lib/utils';
import type { BannerSummary } from '../api/bannersApi';

interface ItemActionProps {
  label: string;
  className: string;
  onClick: () => void;
  children: ReactNode;
}

function ItemAction({ label, className, onClick, children }: ItemActionProps) {
  return (
    <Tooltip content={label}>
      <button
        type="button"
        onClick={onClick}
        // Sem isso, Enter/Espaço no botão iniciaria o arraste
        onKeyDown={(e) => e.stopPropagation()}
        className={cn(
          'p-1.5 md:p-2 text-white rounded-md cursor-pointer [&_svg]:h-3 [&_svg]:w-3 md:[&_svg]:h-4 md:[&_svg]:w-4',
          className,
        )}
        aria-label={`${label} banner`}
      >
        {children}
      </button>
    </Tooltip>
  );
}

interface BannerItemProps {
  banner: BannerSummary;
  isActive: boolean;
  onEdit: (banner: BannerSummary) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

/** Miniatura com ações. Só banners ativos podem ser arrastados. */
export function BannerItem({ banner, isActive, onEdit, onToggle, onDelete }: BannerItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: banner.id,
    disabled: !isActive,
  });

  const dragProps = isActive
    ? {
        ref: setNodeRef,
        style: { transform: CSS.Transform.toString(transform), transition },
        ...attributes,
        ...listeners,
      }
    : {};

  return (
    <div {...dragProps} className={cn('relative', isActive && 'cursor-grab active:cursor-grabbing')}>
      <div
        className={cn(
          'w-full aspect-[21/9] rounded-lg overflow-hidden border-2 bg-muted hover:border-primary transition-colors',
          isActive ? 'border-success' : 'border-border',
          isDragging && 'opacity-50',
        )}
      >
        {banner.imageUrl && <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover" />}

        <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center gap-1 rounded-lg">
          <ItemAction label="Editar" className="bg-info/90 hover:bg-info" onClick={() => onEdit(banner)}>
            <Edit />
          </ItemAction>
          <ItemAction
            label={isActive ? 'Desativar' : 'Ativar'}
            className={isActive ? 'bg-warning/90 hover:bg-warning' : 'bg-success/90 hover:bg-success'}
            onClick={() => onToggle(banner.id)}
          >
            {isActive ? <PowerOff /> : <Power />}
          </ItemAction>
          <ItemAction
            label="Excluir"
            className="bg-destructive/90 hover:bg-destructive"
            onClick={() => onDelete(banner.id)}
          >
            <Trash2 />
          </ItemAction>
        </div>
      </div>
      <p className="text-xs text-center mt-1 truncate px-1">{banner.title}</p>
    </div>
  );
}
