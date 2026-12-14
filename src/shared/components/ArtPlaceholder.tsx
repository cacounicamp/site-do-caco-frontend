import { Image } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

/** Lugar reservado, já no tamanho final, para uma arte que ainda vai chegar. */
export function ArtPlaceholder({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-input text-xs text-muted-foreground',
        className,
      )}
    >
      <Image className="h-5 w-5" />
      Espaço para arte
    </div>
  );
}
