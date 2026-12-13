import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

interface LoadErrorProps {
  message: string;
  onRetry: () => unknown;
  className?: string;
}

/** Uma busca falhou: o motivo e o botão para tentar de novo. */
export function LoadError({ message, onRetry, className }: LoadErrorProps) {
  return (
    <div className={cn('space-y-3 py-12 text-center', className)}>
      <p role="alert" className="text-destructive">
        {message}
      </p>
      <Button variant="outline" onClick={() => onRetry()}>
        Tentar novamente
      </Button>
    </div>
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
