import { SearchInput } from '@/shared/ui/search-input';

interface SubjectSearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function SubjectSearchInput({ value, onChange }: SubjectSearchInputProps) {
  return (
    <SearchInput
      aria-label="Buscar disciplina"
      placeholder="Buscar por código ou nome..."
      value={value}
      onChange={onChange}
      className="flex-1"
    />
  );
}
