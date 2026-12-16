import { cn } from '@/shared/lib/utils';

interface CountBadgeProps {
  count: number;
  /** O que está sendo contado, para leitores de tela: a cor sozinha não diz. */
  label: string;
  /** Vermelho, para o que é problema e não só trabalho a fazer. */
  alert?: boolean;
  className?: string;
}

/** Quantas coisas esperam atenção. Zero não aparece. */
export function CountBadge({ count, label, alert = false, className }: CountBadgeProps) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        'flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-bold leading-none',
        alert ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground',
        className,
      )}
    >
      {count}
      <span className="sr-only"> {label}</span>
    </span>
  );
}
