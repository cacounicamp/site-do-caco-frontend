import { useState, type ComponentProps } from 'react';
import { cn } from '@/shared/lib/utils';
import type { Warning, SeverityLevel } from '../api/warningsApi';
import { SEVERITY, SEVERITY_LEVELS } from '../severity';
import { WarningItem } from './WarningItem';

interface WarningListProps extends Omit<ComponentProps<typeof WarningItem>, 'warning'> {
  warnings: Warning[];
  emptyMessage: string;
}

/** Lista de avisos com filtro por severidade. */
export function WarningList({ warnings, emptyMessage, onEdit, onDelete, onExpire }: WarningListProps) {
  const [filter, setFilter] = useState<SeverityLevel | 'ALL'>('ALL');
  const visible = filter === 'ALL' ? warnings : warnings.filter((warning) => warning.severityLevel === filter);

  const options = [
    {
      value: 'ALL' as const,
      label: 'Todos',
      count: warnings.length,
      active: 'bg-primary text-primary-foreground',
      inactive: 'bg-muted text-muted-foreground hover:bg-muted/70',
    },
    ...SEVERITY_LEVELS.map((level) => ({
      value: level,
      label: SEVERITY[level].label,
      count: warnings.filter((warning) => warning.severityLevel === level).length,
      active: SEVERITY[level].solid,
      inactive: SEVERITY[level].soft,
    })),
  ];

  return (
    <>
      <div className="flex flex-wrap gap-2 mb-4">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={cn(
              'px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
              filter === option.value ? option.active : option.inactive,
            )}
          >
            {option.label} ({option.count})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="text-center py-8 text-sm text-muted-foreground">
          {warnings.length === 0 ? emptyMessage : 'Nenhum aviso neste filtro.'}
        </p>
      ) : (
        <div className="space-y-3">
          {visible.map((warning) => (
            <WarningItem key={warning.id} warning={warning} onEdit={onEdit} onDelete={onDelete} onExpire={onExpire} />
          ))}
        </div>
      )}
    </>
  );
}
