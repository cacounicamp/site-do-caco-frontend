import ReactMarkdown from 'react-markdown';
import { X } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import type { Warning } from '../api/warningsApi';
import { severityOf } from '../severity';

interface WarningAlertProps {
  /** A prévia do formulário ainda não tem `id`. */
  warning: Partial<Warning>;
  onDismiss?: (id: string) => void;
}

/** O aviso como aparece no site. Sem `onDismiss`, não há botão de fechar. */
export function WarningAlert({ warning, onDismiss }: WarningAlertProps) {
  const { id } = warning;
  const { icon: Icon, iconColor, alert } = severityOf(warning.severityLevel);

  return (
    <div className={cn('rounded-lg border-2 p-3 shadow-sm', alert)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex gap-2 flex-1">
          <Icon className={cn('h-4 w-4 flex-shrink-0 mt-0.5', iconColor)} />
          <div className="flex-1 min-w-0 prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&>p]:leading-relaxed [&_a]:text-primary [&_a]:font-semibold [&_a]:hover:underline text-sm">
            <ReactMarkdown>{warning.markdownText}</ReactMarkdown>
          </div>
        </div>
        {onDismiss && id && (
          <button
            type="button"
            onClick={() => onDismiss(id)}
            className="p-0.5 hover:bg-black/10 rounded transition-colors flex-shrink-0"
            aria-label="Fechar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
