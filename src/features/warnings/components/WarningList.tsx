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
      icon: null,
      active: 'bg-primary text-primary-foreground',
      inactive: 'bg-muted text-muted-foreground',
    },
    ...SEVERITY_LEVELS.map((level) => ({
      value: level,
      label: SEVERITY[level].label,
      icon: SEVERITY[level].icon,
      count: warnings.filter((warning) => warning.severityLevel === level).length,
      active: SEVERITY[level].solid,
      inactive: SEVERITY[level].soft,
    })),
  ];

  return (
    <>
      <div className="mb-4 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            aria-label={option.icon ? `Nível ${option.label.toLowerCase()} (${option.count})` : undefined}
            onClick={() => setFilter(option.value)}
            className={cn(
              'flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium',
              filter === option.value ? option.active : option.inactive,
            )}
          >
            {option.icon ? <option.icon className="h-4 w-4" /> : option.label} {option.count}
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
