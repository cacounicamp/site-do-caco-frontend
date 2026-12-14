import { cn } from '@/shared/lib/utils';
import type { EventSummary } from '../api/eventsApi';
import { EVENT_IMPORTANCE, EVENT_STATUS } from '../labels';
import { LiveDot } from './LiveDot';

const TAG = 'inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold';

/** Só o que ajuda a decidir: evento futuro e comum não ganha etiqueta. */
export function EventTags({ status, importance }: { status: EventSummary['status']; importance?: string }) {
  const major = importance === 'MAJOR' && status !== 'ENDED';
  if (status === 'SCHEDULED' && !major) return null;

  return (
    <span className="flex flex-wrap gap-1.5">
      {status !== 'SCHEDULED' && (
        <span
          className={cn(
            TAG,
            status === 'HAPPENING'
              ? 'inline-flex items-center gap-1.5 bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground',
          )}
        >
          {status === 'HAPPENING' && <LiveDot />}
          {EVENT_STATUS[status]}
        </span>
      )}
      {major && (
        <span className={cn(TAG, 'bg-rainbow-green-fill text-rainbow-green-ink')}>{EVENT_IMPORTANCE.MAJOR}</span>
      )}
    </span>
  );
}
