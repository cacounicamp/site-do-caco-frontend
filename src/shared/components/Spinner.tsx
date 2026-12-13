import { cn } from '@/shared/lib/utils';

/** Indicador de carregamento centralizado. */
export function Spinner({ className }: { className?: string }) {
  return (
    <div role="status" aria-label="Carregando" className={cn('flex items-center justify-center p-8', className)}>
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  );
}
