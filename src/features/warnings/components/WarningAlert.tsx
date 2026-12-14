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
  const { icon: Icon, label, alert } = severityOf(warning.severityLevel);

  return (
    <div className={cn('flex items-center gap-3 rounded-lg py-1.5 pl-3.5 pr-1.5 text-sm', alert)}>
      <Icon className="h-5 w-5 shrink-0" role="img" aria-label={`Aviso de nível ${label.toLowerCase()}`} />
      <div className="min-w-0 flex-1 py-1.5 [&_a]:font-semibold [&_a]:underline [&_p+p]:mt-2">
        <ReactMarkdown>{warning.markdownText}</ReactMarkdown>
      </div>
      {onDismiss && id && (
        <button
          type="button"
          onClick={() => onDismiss(id)}
          className="flex h-9 w-9 shrink-0 items-center justify-center self-start rounded-md hover:ring-1 hover:ring-inset hover:ring-current"
          aria-label="Fechar aviso"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
