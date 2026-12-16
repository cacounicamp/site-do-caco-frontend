import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';

interface FormCardProps {
  title: string;
  description: string;
  /** Começa fechado e abre pelo título. Sem isso, fica sempre aberto. */
  collapsible?: boolean;
  children: ReactNode;
}

/** O cartão de um formulário do painel. Fechado, o formulário continua montado: nada se perde. */
export function FormCard({ title, description, collapsible = false, children }: FormCardProps) {
  const id = useId();
  const [open, setOpen] = useState(!collapsible);

  return (
    <Card>
      {collapsible ? (
        <h3>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
            className="flex w-full items-center gap-3 rounded-lg p-4 text-left hover:bg-muted"
          >
            <span className="min-w-0 flex-1 space-y-1.5">
              <span className="block text-2xl font-semibold leading-none tracking-tight">{title}</span>
              <span className="block text-sm text-muted-foreground">{description}</span>
            </span>
            <ChevronDown className={cn('h-5 w-5 shrink-0', open && 'rotate-180')} />
          </button>
        </h3>
      ) : (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      )}
      <CardContent id={id} hidden={!open} className={cn(collapsible && 'pt-2')}>
        {children}
      </CardContent>
    </Card>
  );
}
