import { Search, X } from 'lucide-react';
import { Input } from '@/shared/ui/input';
import { cn } from '@/shared/lib/utils';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  'aria-label': string;
  placeholder?: string;
  /** Classes da caixa em volta, para largura e posição. */
  className?: string;
}

/** Campo de busca com lupa e botão de limpar. */
export function SearchInput({ value, onChange, placeholder = 'Buscar...', className, ...props }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        {...props}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        // O espaço do botão de limpar só existe quando ele aparece; o texto longo termina em reticências
        className={cn('pl-9 text-ellipsis', value ? 'pr-9' : 'pr-3')}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpar busca"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
