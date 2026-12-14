import { Link } from 'react-router-dom';
import { EventRow, useEventTimeline } from '@/features/events';
import { Spinner } from '@/shared/components/Spinner';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';

const SHOWN = 3;

/**
 * Os próximos eventos, em linhas; o mais próximo (ou o que está acontecendo) tem a arte em destaque.
 * No computador o card fica da altura do banner ao lado e a lista rola por dentro.
 */
export function UpcomingEvents({ className }: { className?: string }) {
  const { data, error, isPending, refetch } = useEventTimeline('upcoming', SHOWN);
  const events = data?.pages[0]?.content ?? [];

  return (
    <section aria-labelledby="proximos" className={cn('lg:relative lg:self-stretch', className)}>
      <div className="flex flex-col overflow-hidden rounded-xl border bg-card lg:absolute lg:inset-0">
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
          <ul className="min-h-0 flex-1 divide-y lg:overflow-y-auto">
            {events.map((event, index) => (
              <li key={event.id}>
                <EventRow event={event} featured={index === 0} />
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
