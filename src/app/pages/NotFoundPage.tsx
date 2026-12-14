import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
import { EmptyState } from '@/shared/components/EmptyState';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Página não encontrada');

  return (
    <EmptyState
      as="h1"
      title="Página não encontrada"
      className="min-h-[60vh] justify-center"
      action={
        <Button asChild>
          <Link to="/">Ir para o início</Link>
        </Button>
      }
    >
      Esse endereço não existe ou a página foi removida.
    </EmptyState>
  );
}
