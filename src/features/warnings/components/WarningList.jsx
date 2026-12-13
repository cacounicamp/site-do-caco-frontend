import { useState } from 'react';
import { cn } from '@/shared/lib/utils';
import { SEVERITY, SEVERITY_LEVELS } from '../severity';
import { WarningItem } from './WarningItem';

/** Lista de avisos com filtro por severidade. */
export function WarningList({ warnings, emptyMessage, onEdit, onDelete, onExpire }) {
  const [filter, setFilter] = useState('ALL');
  const visible = filter === 'ALL' ? warnings : warnings.filter((warning) => warning.severityLevel === filter);

  const options = [
    {
      value: 'ALL',
      label: 'Todos',
      count: warnings.length,
      active: 'bg-primary text-primary-foreground',
      inactive: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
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
