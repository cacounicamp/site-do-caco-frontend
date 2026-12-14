import { Link } from 'react-router-dom';
import type { EventSummary } from '../api/eventsApi';
import { formatSchedule } from '../utils/dates';
import { DateBlock } from './DateBlock';
import { EventTags } from './EventTags';

/** O evento numa linha: data, título, horário e local. A linha inteira leva a ele. */
export function EventRow({ event }: { event: EventSummary }) {
  return (
    <Link to={`/eventos/${event.slug}`} className="group flex items-center gap-3 p-3 hover:bg-muted">
      <DateBlock date={event.startDate} />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 font-display text-[17px] font-semibold leading-snug">{event.title}</span>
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
