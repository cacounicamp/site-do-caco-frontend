import { Link } from 'react-router-dom';
import { EventRow, useEventTimeline } from '@/features/events';
import { Spinner } from '@/shared/components/Spinner';
import { Button } from '@/shared/ui/button';

const SHOWN = 4;

/** Os próximos eventos, em linhas. Os que passaram ficam no calendário. */
export function UpcomingEvents({ className }: { className?: string }) {
  const { data, error, isPending, refetch } = useEventTimeline('upcoming', SHOWN);
  const events = data?.pages[0]?.content ?? [];

  return (
    <section aria-labelledby="proximos" className={className}>
      <div className="overflow-hidden rounded-xl border bg-card">
        <h2 id="proximos" className="border-b px-3 py-2 text-lg font-bold">
          Próximos eventos
        </h2>
        {isPending ? (
          <Spinner />
        ) : error && !data ? (
          <div className="space-y-2 p-3 text-sm">
            <p role="alert" className="text-destructive">
              {error.message}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : events.length === 0 ? (
          <p className="p-3 text-sm text-muted-foreground">Nada marcado por enquanto.</p>
        ) : (
          <ul className="divide-y">
            {events.map((event) => (
              <li key={event.id}>
                <EventRow event={event} />
              </li>
            ))}
          </ul>
        )}
        <Link to="/calendario" className="block border-t p-3 text-center text-sm text-primary hover:underline">
          Ver calendário
        </Link>
      </div>
    </section>
  );
}
