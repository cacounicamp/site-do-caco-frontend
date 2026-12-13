import { Search, X } from 'lucide-react';
import { Input } from '@/shared/ui/input';

interface SubjectSearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function SubjectSearchInput({ value, onChange }: SubjectSearchInputProps) {
  return (
    <div className="relative flex-1">
      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        aria-label="Buscar disciplina"
        placeholder="Buscar por código ou nome..."
        className="pl-8 pr-8"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpar busca"
          className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
