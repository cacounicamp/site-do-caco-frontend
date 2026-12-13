import { cn } from '@/shared/lib/utils';
import type { SeverityLevel } from '../api/warningsApi';
import { SEVERITY, SEVERITY_LEVELS } from '../severity';

interface SeveritySelectorProps {
  value: SeverityLevel;
  onChange: (level: SeverityLevel) => void;
}

export function SeveritySelector({ value, onChange }: SeveritySelectorProps) {
  return (
    <fieldset>
      <legend className="block text-sm font-medium mb-2">Nível de severidade</legend>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {SEVERITY_LEVELS.map((level) => {
          const { label, icon: Icon, solid, soft } = SEVERITY[level];
          return (
            <button
              key={level}
              type="button"
              aria-pressed={value === level}
              onClick={() => onChange(level)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 px-3 py-2.5 rounded-lg font-medium transition-colors',
                value === level ? solid : soft,
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="text-xs">{label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
