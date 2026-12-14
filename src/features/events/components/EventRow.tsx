import { Link } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import type { EventSummary } from '../api/eventsApi';
import { formatSchedule } from '../utils/dates';
import { DateBlock } from './DateBlock';
import { EventTags } from './EventTags';

/**
 * O evento numa linha: arte, título, horário e local. A linha inteira leva a ele.
 * Sem arte, a data ocupa o lugar dela. `featured` mostra a arte grande, em cima.
 */
export function EventRow({ event, featured = false }: { event: EventSummary; featured?: boolean }) {
  const large = featured && !!event.coverImage;

  return (
    <Link
      to={`/eventos/${event.slug}`}
      className={cn('group flex gap-3 p-3 hover:bg-muted', large ? 'flex-col' : 'items-center')}
    >
      {event.coverImage ? (
        <img
          src={event.coverImage}
          alt=""
          className={cn(
            'aspect-[4/3] shrink-0 rounded-lg border bg-muted object-cover',
            large ? 'w-full lg:aspect-[16/10]' : 'w-36',
          )}
        />
      ) : (
        <DateBlock date={event.startDate} />
      )}
      <span className="min-w-0 flex-1">
        <span className={cn('line-clamp-2 font-display font-semibold leading-snug', large ? 'text-xl' : 'text-[17px]')}>
          {event.title}
        </span>
        <span className="block text-sm text-muted-foreground">
          {formatSchedule(event.startDate, event.endDate)}
          {event.location && ` · ${event.location.name}`}
        </span>
        <span className="mt-1 block empty:hidden">
          <EventTags status={event.status} importance={event.importance} />
        </span>
      </span>
    </Link>
  );
}
