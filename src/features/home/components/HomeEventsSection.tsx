import { CalendarClock, History } from 'lucide-react';
import { EventSummaryCard, type useEventTimeline } from '@/features/events';
import { HomeCarousel, type HomeCarouselProps } from './HomeCarousel';

type Timeline = ReturnType<typeof useEventTimeline>;
type Event = NonNullable<Timeline['data']>['pages'][number]['content'][number];

interface EventsCarouselProps extends Pick<HomeCarouselProps<Event>, 'title' | 'subtitle' | 'icon'> {
  events: Timeline;
  errorMessage: string;
}

/** `events` é o resultado de `useEventTimeline`: rolar até o fim busca a próxima página. */
function EventsCarousel({ events, errorMessage, ...props }: EventsCarouselProps) {
  const items = events.data?.pages.flatMap((page) => page.content ?? []) ?? [];

  return (
    <HomeCarousel
      items={items}
      renderItem={(event) => <EventSummaryCard event={event} />}
      onEndReached={() => events.hasNextPage && !events.isFetchingNextPage && events.fetchNextPage()}
      loading={events.isFetching}
      // Se só a página seguinte falhou, os eventos já carregados continuam na tela
      error={events.isError && items.length === 0 ? events.error.message || errorMessage : null}
      onRetry={() => events.refetch()}
      {...props}
    />
  );
}

interface HomeEventsSectionProps {
  upcoming: Timeline;
  past: Timeline;
}

export function HomeEventsSection({ upcoming, past }: HomeEventsSectionProps) {
  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Eventos</h2>
        <p className="text-sm text-muted-foreground">
          Fique por dentro do que vai acontecer e relembre os eventos que já passaram.
        </p>
      </div>

      <div className="space-y-5">
        <EventsCarousel
          events={upcoming}
          errorMessage="Erro ao carregar próximos eventos"
          title="Próximos eventos"
          subtitle="Novidades e eventos em breve"
          icon={<CalendarClock className="h-5 w-5 text-primary" />}
        />
        <EventsCarousel
          events={past}
          errorMessage="Erro ao carregar eventos anteriores"
          title="Eventos anteriores"
          subtitle="Confira os eventos já encerrados"
          icon={<History className="h-5 w-5 text-primary" />}
        />
      </div>
    </section>
  );
}
