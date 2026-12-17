import { EventRow, type EventSummary } from '@/features/events';
import { BoredFrog } from '@/shared/components/BoredFrog';
import { EmptyState } from '@/shared/components/EmptyState';
import { Button } from '@/shared/ui/button';

function EventList({ events }: { events: EventSummary[] }) {
  return (
    <ul className="divide-y overflow-hidden rounded-xl border bg-card">
      {events.map((event) => (
        <li key={event.id}>
          <EventRow event={event} />
        </li>
      ))}
    </ul>
  );
}

/** Agenda em lista, para telas pequenas: o que vem primeiro, o que passou depois. */
export function MobileCalendarView({ events, onNextMonth }: { events: EventSummary[]; onNextMonth: () => void }) {
  if (events.length === 0) {
    return (
      <EmptyState
        art={<BoredFrog />}
        title="Nenhum evento neste mês"
        action={
          <Button variant="outline" onClick={onNextMonth}>
            Ver o mês seguinte
          </Button>
        }
      >
        O brejo está quieto.
      </EmptyState>
    );
  }

  const sorted = [...events].sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));
  const coming = sorted.filter((event) => event.status !== 'ENDED');
  const ended = sorted.filter((event) => event.status === 'ENDED').reverse();

  return (
    <div className="space-y-6">
      {coming.length > 0 && <EventList events={coming} />}
      {ended.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-bold text-muted-foreground">Já aconteceram</h3>
          <EventList events={ended} />
        </section>
      )}
    </div>
  );
}
