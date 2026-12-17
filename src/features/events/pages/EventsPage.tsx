import { useSearchParams } from 'react-router-dom';
import { BoredFrog } from '@/shared/components/BoredFrog';
import { EmptyState } from '@/shared/components/EmptyState';
import { InfiniteSentinel } from '@/shared/components/InfiniteSentinel';
import { LoadError } from '@/shared/components/LoadError';
import { Pager } from '@/shared/components/Pager';
import { Spinner } from '@/shared/components/Spinner';
import { usePagedList } from '@/shared/hooks/usePagedList';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { LineTabsList, LineTabsTrigger, Tabs, TabsContent } from '@/shared/ui/tabs';
import { eventsApi, type EventPeriod } from '../api/eventsApi';
import { EventCard } from '../components/EventCard';
import { eventKeys } from '../hooks/useEvents';

const PAGE_SIZE = 12;

interface EventListProps {
  period: EventPeriod;
  list: ReturnType<typeof useEventList>;
  page: number;
  onPageChange: (page: number) => void;
}

const useEventList = (period: EventPeriod, page: number) =>
  usePagedList(eventKeys.list(period), (next) => eventsApi.list(period, next, PAGE_SIZE), page);

function EventList({ period, list, page, onPageChange }: EventListProps) {
  if (list.isPending) return <Spinner className="min-h-[40vh]" />;
  if (list.error) return <LoadError message={list.error.message} onRetry={list.refetch} />;

  if (list.items.length === 0) {
    return (
      <EmptyState art={<BoredFrog />} title={period === 'past' ? 'Nenhum evento passado' : 'Nenhum evento marcado'}>
        O brejo está quieto.
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {list.items.map((event) => (
          <li key={event.id}>
            <EventCard event={event} />
          </li>
        ))}
      </ul>
      {list.scrolling ? (
        <InfiniteSentinel {...list.more} />
      ) : (
        <Pager page={page} totalPages={list.totalPages} disabled={list.isPlaceholderData} onChange={onPageChange} />
      )}
    </div>
  );
}

/** Todos os eventos. A aba e a página ficam no endereço, para voltar ao mesmo lugar. */
export function EventsPage() {
  usePageTitle('Eventos');
  const [params, setParams] = useSearchParams();
  const period: EventPeriod = params.get('ver') === 'passados' ? 'past' : 'upcoming';
  const page = Math.max(0, Math.floor(Number(params.get('pagina')) || 1) - 1);

  const list = useEventList(period, page);

  const changePeriod = (value: string) => setParams(value === 'past' ? { ver: 'passados' } : {}, { replace: true });

  const changePage = (next: number) => {
    const search = new URLSearchParams(params);
    if (next > 0) search.set('pagina', String(next + 1));
    else search.delete('pagina');
    window.scrollTo({ top: 0 });
    setParams(search);
  };

  return (
    <div className="container py-8">
      <h1 className="mb-4 text-3xl font-bold">Eventos</h1>

      <Tabs value={period} onValueChange={changePeriod}>
        <div className="relative mb-6">
          <LineTabsList>
            <LineTabsTrigger value="upcoming">Próximos</LineTabsTrigger>
            <LineTabsTrigger value="past">Já aconteceram</LineTabsTrigger>
          </LineTabsList>
          {!list.scrolling && !list.error && (
            <div className="absolute inset-y-0 right-0 flex items-center">
              <Pager
                compact
                page={page}
                totalPages={list.totalPages}
                disabled={list.isPlaceholderData}
                onChange={changePage}
              />
            </div>
          )}
        </div>
        <TabsContent value={period}>
          <EventList key={period} period={period} list={list} page={page} onPageChange={changePage} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
