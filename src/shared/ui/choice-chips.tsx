import { Badge } from '@/shared/ui/badge';
import { cn } from '@/shared/lib/utils';

interface ChoiceChipsProps<T extends string> {
  options: [value: T, label: string][];
  value: string | undefined;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  className?: string;
}

/** Escolha única em etiquetas clicáveis, para poucas opções. No lugar de botões de rádio. */
export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  className,
}: ChoiceChipsProps<T>) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {options.map(([option, label]) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className="rounded-md"
        >
          <Badge
            variant={value === option ? 'default' : 'outline'}
            className={cn(
              'cursor-pointer',
              size === 'md' && 'px-4 py-1.5 text-sm',
              value !== option && 'text-muted-foreground hover:bg-muted',
            )}
          >
            {label}
          </Badge>
        </button>
      ))}
    </div>
  );
}
