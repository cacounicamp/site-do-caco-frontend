import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useScrollHint } from '@/shared/hooks/useScrollHint';
import { EventRow, useEventTimeline } from '@/features/events';
import { ArtPlaceholder } from '@/shared/components/ArtPlaceholder';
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
  const { ref, more } = useScrollHint();

  return (
    <section aria-labelledby="proximos" className={cn('lg:relative lg:self-stretch', className)}>
      <div className="flex flex-col overflow-hidden rounded-xl border bg-card lg:absolute lg:inset-0">
        <h2 id="proximos" className="border-b px-3 py-2 text-lg font-bold">
          Próximos eventos
        </h2>
        {isPending ? (
          <Spinner className="lg:flex-1" />
        ) : error && !data ? (
          <div className="space-y-2 p-3 text-sm lg:flex-1">
            <p role="alert" className="text-destructive">
              {error.message}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : events.length === 0 ? (
          <div className="flex min-h-0 flex-1 flex-col p-3">
            <p className="text-sm text-muted-foreground">Nada marcado por enquanto.</p>
            <div className="hidden min-h-0 flex-1 items-center justify-center py-3 lg:flex">
              <ArtPlaceholder className="h-full max-h-48 w-full max-w-56" />
            </div>
          </div>
        ) : (
          <>
            <div className="relative flex min-h-0 flex-1 flex-col">
              <ul ref={ref} className="min-h-0 flex-1 divide-y lg:overflow-y-auto">
                {events.map((event, index) => (
                  <li key={event.id}>
                    <EventRow event={event} featured={index === 0} />
                  </li>
                ))}
              </ul>
              {more && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-card to-transparent" />
              )}
            </div>
            {/* Numa faixa própria: por cima da lista, cobriria o que está escrito no evento */}
            {more && (
              <div aria-hidden className="flex h-5 items-center justify-center text-muted-foreground">
                <ChevronDown className="h-4 w-4" />
              </div>
            )}
          </>
        )}
        <Link to="/calendario" className="block border-t p-3 text-center text-sm text-primary hover:underline">
          Ver calendário
        </Link>
      </div>
    </section>
  );
}
