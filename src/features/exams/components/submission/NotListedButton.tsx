import { Plus } from 'lucide-react';
import { Button } from '@/shared/ui/button';

/** O último item das listas: só depois de procurar é que se sugere algo novo. */
export function NotListedButton({ onClick }: { onClick: () => void }) {
  return (
    <Button type="button" variant="outline" size="sm" className="w-full" onClick={onClick}>
      <Plus size={15} /> Não está na lista
    </Button>
  );
}
