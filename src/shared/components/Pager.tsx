import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';

interface PagerProps {
  /** Começa em zero. */
  page: number;
  totalPages: number;
  disabled?: boolean;
  onChange: (page: number) => void;
}

/** Anterior e próxima, para o computador. Com uma página só, não aparece. */
export function Pager({ page, totalPages, disabled = false, onChange }: PagerProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Páginas" className="flex items-center justify-center gap-3">
      <IconButton
        label="Página anterior"
        variant="outline"
        onClick={() => onChange(page - 1)}
        disabled={disabled || page === 0}
      >
        <ChevronLeft />
      </IconButton>
      <span className="text-sm text-muted-foreground">
        Página {page + 1} de {totalPages}
      </span>
      <IconButton
        label="Próxima página"
        variant="outline"
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= totalPages - 1}
      >
        <ChevronRight />
      </IconButton>
    </nav>
  );
}
