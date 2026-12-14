import ReactMarkdown from 'react-markdown';
import { format } from 'date-fns';
import { AlertTriangle, Clock, Edit2, Trash2, XCircle } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { Tooltip } from '@/shared/ui/tooltip';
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
              <span className={cn('px-3 py-1 rounded-full text-xs font-semibold', severity.solid)}>
                {severity.label}
              </span>
              {!isActive && (
                <span className="px-2 sm:px-3 py-1 rounded-full text-xs font-semibold bg-muted text-muted-foreground border">
                  Inativo
                </span>
              )}
            </div>

            <div className="prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 text-sm sm:text-base">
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

          <div className="flex gap-2 justify-end sm:flex-shrink-0">
            {isActive && onExpire && (
              <Tooltip content="Forçar expiração">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onExpire(warning.id)}
                  className="h-8 w-8 p-0 text-warning hover:text-warning hover:bg-warning/10"
                  aria-label="Forçar expiração"
                >
                  <XCircle className="h-4 w-4" />
                </Button>
              </Tooltip>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(warning)}
              className="h-8 w-8 p-0"
              aria-label="Editar aviso"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(warning.id)}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
              aria-label="Excluir aviso"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
