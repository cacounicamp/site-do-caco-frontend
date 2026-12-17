import type { ReactNode } from 'react';
import { ArtPlaceholder } from '@/shared/components/ArtPlaceholder';
import { cn } from '@/shared/lib/utils';

interface EmptyStateProps {
  title: string;
  children?: ReactNode;
  /** A ilustração. Sem ela, fica o espaço reservado. */
  art?: ReactNode;
  /** A próxima coisa a fazer. */
  action?: ReactNode;
  /** `h1` quando o estado é a página inteira. */
  as?: 'h1' | 'h2';
  className?: string;
}

/** Lista vazia, erro ou página não encontrada: arte, uma frase e uma saída. */
export function EmptyState({ title, children, art, action, as: Heading = 'h2', className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-4 py-12 text-center', className)}>
      {art ?? <ArtPlaceholder className="h-32 w-40" />}
      <Heading className="text-xl font-bold">{title}</Heading>
      {children && <div className="max-w-md text-muted-foreground">{children}</div>}
      {action}
    </div>
  );
}
