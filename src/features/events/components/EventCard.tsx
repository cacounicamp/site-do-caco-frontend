import { Link } from 'react-router-dom';
import type { EventSummary } from '../api/eventsApi';
import { formatDay } from '../utils/dates';
import { DateBlock } from './DateBlock';
import { EventTags } from './EventTags';

/** A arte, o nome e a data. O evento encerrado já abre na galeria, se tiver uma. */
export function EventCard({ event }: { event: EventSummary }) {
  const ended = event.status === 'ENDED';

  return (
    <Link to={`/eventos/${event.slug}${ended ? '?aba=galeria' : ''}`} className="group block">
      {event.coverImage ? (
        <img
          src={event.coverImage}
          alt=""
          loading="lazy"
          className="aspect-video w-full rounded-xl border bg-muted object-cover"
        />
      ) : (
        <span className="flex aspect-video w-full items-center justify-center rounded-xl border bg-muted">
          <DateBlock date={event.startDate} />
        </span>
      )}
      <span className="mt-2 line-clamp-2 font-display text-xl font-semibold leading-snug group-hover:underline">
        {event.title}
      </span>
      <span className="block text-sm text-muted-foreground">{formatDay(event.startDate)}</span>
      {!ended && (
        <span className="mt-1 block empty:hidden">
          <EventTags status={event.status} importance={event.importance} />
        </span>
      )}
    </Link>
  );
}
