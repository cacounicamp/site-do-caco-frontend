import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import { cn } from '@/shared/lib/utils';

interface PagerProps {
  /** Começa em zero. */
  page: number;
  totalPages: number;
  disabled?: boolean;
  /** A versão curta, para o alto da lista, ao lado de abas ou da busca. */
  compact?: boolean;
  onChange: (page: number) => void;
}

/** Anterior e próxima, para o computador. Com uma página só, não aparece. */
export function Pager({ page, totalPages, disabled = false, compact = false, onChange }: PagerProps) {
  if (totalPages <= 1) return null;

  const variant = compact ? 'ghost' : 'outline';
  return (
    <nav
      aria-label={compact ? 'Páginas, no alto' : 'Páginas'}
      className={cn('flex items-center justify-center', compact ? 'shrink-0 gap-1' : 'gap-3')}
    >
      <IconButton
        label="Página anterior"
        variant={variant}
        onClick={() => onChange(page - 1)}
        disabled={disabled || page === 0}
      >
        <ChevronLeft />
      </IconButton>
      <span className="text-sm tabular-nums text-muted-foreground">
        {compact ? `${page + 1} de ${totalPages}` : `Página ${page + 1} de ${totalPages}`}
      </span>
      <IconButton
        label="Próxima página"
        variant={variant}
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= totalPages - 1}
      >
        <ChevronRight />
      </IconButton>
    </nav>
  );
}
