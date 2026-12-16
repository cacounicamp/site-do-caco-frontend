import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui/button';
import { useEventTimeline } from '../hooks/useEvents';
import { EventCard } from './EventCard';

// Múltiplo de 3, para a última linha da grade não ficar incompleta
const SHOWN = 9;

/**
 * Os últimos eventos que acabaram, pela arte: o caminho rápido até as fotos.
 * No celular é uma faixa que desliza para o lado. Sem eventos (ou se a busca falhar), não aparece.
 */
export function PastEvents({ className }: { className?: string }) {
  const { data } = useEventTimeline('past', SHOWN);
  const events = data?.pages[0]?.content ?? [];

  if (events.length === 0) return null;

  return (
    <section aria-labelledby="passados" className={className}>
      <h2 id="passados" className="mb-3 text-2xl font-bold">
        Já aconteceram
      </h2>
      {/* A margem negativa leva a faixa até a borda da tela, mostrando que há mais */}
      <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-x-4 md:gap-y-6 md:overflow-visible md:px-0">
        {events.map((event) => (
          <li key={event.id} className="w-[82%] max-w-80 shrink-0 snap-start md:w-auto md:max-w-none">
            <EventCard event={event} />
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-center">
        <Button variant="outline" asChild>
          <Link to="/eventos?ver=passados">Ver mais</Link>
        </Button>
      </div>
    </section>
  );
}
