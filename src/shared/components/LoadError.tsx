import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { CryingFrog } from '@/shared/components/CryingFrog';
import { EmptyState } from '@/shared/components/EmptyState';

interface LoadErrorProps {
  message: string;
  onRetry: () => unknown;
  className?: string;
}

/** Uma busca falhou: o motivo e o botão para tentar de novo. */
export function LoadError({ message, onRetry, className }: LoadErrorProps) {
  return (
    <EmptyState
      className={className}
      art={<CryingFrog />}
      title="Não deu para carregar"
      action={<Button onClick={() => onRetry()}>Tentar novamente</Button>}
    >
      <p role="alert">{message}</p>
    </EmptyState>
  );
}

/** O mesmo, para uma seção que divide a tela com outras. */
export function LoadErrorCard({ message, onRetry }: Omit<LoadErrorProps, 'className'>) {
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-3 p-6">
        <p role="alert" className="text-sm text-destructive">
          {message}
        </p>
        <Button variant="outline" size="sm" onClick={() => onRetry()}>
          Tentar novamente
        </Button>
      </CardContent>
    </Card>
  );
}
