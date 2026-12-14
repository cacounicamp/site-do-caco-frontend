import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';
import { AlertTriangle, Clock, Pencil, Trash2, XCircle } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import { Card, CardContent } from '@/shared/ui/card';
import { cn } from '@/shared/lib/utils';
import type { Warning } from '../api/warningsApi';
import { severityOf } from '../severity';

const formatDateTime = (value: string) => format(new Date(value), 'dd/MM/yyyy HH:mm');

interface WarningItemProps {
  warning: Warning;
  onEdit: (warning: Warning) => void;
  onDelete: (id: string) => void;
  onExpire?: (id: string) => void;
}

export function WarningItem({ warning, onEdit, onDelete, onExpire }: WarningItemProps) {
  const severity = severityOf(warning.severityLevel);
  const now = new Date();
  const isActive = now >= new Date(warning.startsAt) && now <= new Date(warning.expiresAt);

  return (
    <Card className={cn(!isActive && 'opacity-60')}>
      <CardContent className="p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <severity.icon
                className={cn('h-8 w-8 rounded-full p-1.5', severity.alert)}
                role="img"
                aria-label={`Nível ${severity.label.toLowerCase()}`}
              />
              {!isActive && (
                <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-semibold bg-muted text-muted-foreground border">
                  Inativo
                </span>
              )}
            </div>

            <div className="text-sm [&_a]:underline [&_p+p]:mt-2">
              <ReactMarkdown>{warning.markdownText}</ReactMarkdown>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <strong className="font-medium">Início:</strong> {formatDateTime(warning.startsAt)}
              </span>
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                <strong className="font-medium">Término:</strong> {formatDateTime(warning.expiresAt)}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-1 sm:flex-shrink-0">
            {isActive && onExpire && (
              <IconButton label="Encerrar agora" onClick={() => onExpire(warning.id)}>
                <XCircle />
              </IconButton>
            )}
            <IconButton label="Editar aviso" onClick={() => onEdit(warning)}>
              <Pencil />
            </IconButton>
            <IconButton
              label="Excluir aviso"
              className="text-destructive hover:text-destructive"
              onClick={() => onDelete(warning.id)}
            >
              <Trash2 />
            </IconButton>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
