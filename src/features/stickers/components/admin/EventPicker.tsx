import { useCallback, useState, type ReactNode } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/lib/utils';
import { InfiniteSentinel } from '@/shared/components/InfiniteSentinel';
import { Spinner } from '@/shared/components/Spinner';
import { useIsMobile } from '@/shared/hooks/useMediaQuery';
import { useManagedEvents } from '@/features/events';

import type { Schema } from '@/shared/types/schemas';
const PER_PAGE = 6;

interface OptionProps {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}

function Option({ selected, onClick, children }: OptionProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        'flex flex-col overflow-hidden rounded-lg border-2',
        selected ? 'border-primary bg-primary/10 ring-2 ring-primary/50' : 'border-border hover:border-primary/50',
      )}
    >
      {children}
    </button>
  );
}

interface EventPickerProps {
  value: string;
  onChange: (id: string) => void;
  current?: Schema<'EventSummaryDTO'> | null;
}

/** `value` é o id do evento, ou vazio. `current` é o evento já salvo na figurinha. */
export function EventPicker({ value, onChange, current }: EventPickerProps) {
  const { data, error } = useManagedEvents();
  const [page, setPage] = useState(0);
  const isMobile = useIsMobile();
  const showMore = useCallback(() => setPage((current) => current + 1), []);

  if (error && !data)
    return (
      <p role="alert" className="text-sm text-destructive">
        Erro ao carregar eventos: {error.message}
      </p>
    );
  if (!data) return <Spinner />;

  // O evento atual aparece mesmo que seja antigo demais para a lista
  const events = current && !data.some((event) => event.id === current.id) ? [current, ...data] : data;
  const pages = Math.max(1, Math.ceil(events.length / PER_PAGE));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        <Option selected={!value} onClick={() => onChange('')}>
          <span className="flex flex-1 flex-col items-center justify-center gap-2 py-4">
            <X className="h-6 w-6 text-muted-foreground" />
            <span className="text-xs font-medium">Sem evento</span>
          </span>
        </Option>
        {events.slice(isMobile ? 0 : page * PER_PAGE, (page + 1) * PER_PAGE).map((event) => (
          <Option key={event.id} selected={value === event.id} onClick={() => onChange(event.id)}>
            <span className="flex aspect-[4/3] w-full items-center justify-center bg-muted">
              {event.coverImage ? (
                <img src={event.coverImage} alt="" className="h-full w-full object-cover" />
              ) : (
                <Calendar className="h-8 w-8 text-muted-foreground" />
              )}
            </span>
            <span className="p-2 text-left">
              <span className="block text-sm font-medium line-clamp-2">{event.title}</span>
              <span className="block text-xs text-muted-foreground">
                {new Date(event.startDate).toLocaleDateString('pt-BR')}
              </span>
            </span>
          </Option>
        ))}
      </div>

      {/* A `key` faz o observador olhar de novo depois de cada trecho */}
      {isMobile && <InfiniteSentinel key={page} hasMore={page < pages - 1} loading={false} onLoadMore={showMore} />}

      {!isMobile && pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Eventos anteriores"
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            {page + 1} de {pages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Próximos eventos"
            onClick={() => setPage(page + 1)}
            disabled={page >= pages - 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
