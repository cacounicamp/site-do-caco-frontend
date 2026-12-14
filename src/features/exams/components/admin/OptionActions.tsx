import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/button';

interface OptionActionsProps {
  name: string;
  onEdit: () => void;
  onDelete: () => void;
}

/** Editar e excluir, ao lado de uma opção dos cadastros de professor e de tipo. */
export function OptionActions({ name, onEdit, onDelete }: OptionActionsProps) {
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        aria-label={`Editar ${name}`}
        onClick={onEdit}
      >
        <Pencil size={15} />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7 hover:text-destructive"
        aria-label={`Excluir ${name}`}
        onClick={onDelete}
      >
        <Trash2 size={15} />
      </Button>
    </>
  );
}
