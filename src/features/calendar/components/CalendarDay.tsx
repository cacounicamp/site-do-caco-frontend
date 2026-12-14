import { useRef, useState, useEffect } from 'react';
import { formatHours, type EventSummary } from '@/features/events';
import { cn } from '@/shared/lib/utils';
import { Clock, ChevronDown } from 'lucide-react';
import { Tooltip } from '@/shared/ui/tooltip';

interface CalendarDayProps {
  /** Dia do mês. */
  date: number;
  events: EventSummary[];
  isToday: boolean;
  onEventClick: (event: EventSummary) => void;
}

export function CalendarDay({ date, events, isToday, onEventClick }: CalendarDayProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showIndicator, setShowIndicator] = useState(false);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      const hasContentBelow = scrollHeight > clientHeight + scrollTop + 5;
      setShowIndicator(hasContentBelow);
    }
  };

  useEffect(() => {
    checkScroll();
  }, [events]);

  // Prioritize events: Happening -> With Image -> Others
  const sortedEvents = [...events].sort((a, b) => {
    if (a.status === 'HAPPENING' && b.status !== 'HAPPENING') return -1;
    if (b.status === 'HAPPENING' && a.status !== 'HAPPENING') return 1;
    if (a.coverImage && !b.coverImage) return -1;
    if (!a.coverImage && b.coverImage) return 1;
    return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  });

  const getEventStyle = (event: EventSummary) => {
    if (event.status === 'HAPPENING') return 'border-primary bg-primary text-primary-foreground hover:bg-primary/90';
    if (event.status === 'ENDED') return 'border-border bg-muted text-muted-foreground hover:border-input';
    return 'border-transparent bg-rainbow-green-fill text-rainbow-green-ink hover:border-rainbow-green-ink';
  };

  return (
    <div
      className={cn(
        'h-[180px] border-r border-b last:border-r-0 p-1.5 relative flex flex-col gap-1',
        isToday && 'ring-2 ring-primary ring-inset z-10',
      )}
    >
      {/* Header do Dia */}
      <div className="flex justify-between items-start mb-1 h-8 shrink-0">
        <span
          className={cn(
            'text-[15px] font-medium w-8 h-8 flex items-center justify-center rounded-full',
            isToday
              ? 'bg-primary text-primary-foreground font-bold shadow-sm scale-110'
              : 'text-muted-foreground group-hover:bg-muted group-hover:text-foreground',
          )}
        >
          {date}
        </span>

        {events.length > 0 && (
          <span className="text-xs text-muted-foreground font-medium pt-1 pr-1">{events.length}</span>
        )}
      </div>

      {/* Lista de eventos scrollable */}
      <div ref={scrollRef} onScroll={checkScroll} className="flex flex-col gap-1.5 flex-1 overflow-y-auto pr-1 pb-1">
        {sortedEvents.map((event) => {
          const hasImage = !!event.coverImage;

          return (
            <Tooltip key={event.id} content={event.title}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEventClick(event);
                }}
                className={cn(
                  'w-full text-left rounded-md relative overflow-hidden shrink-0 border',
                  hasImage ? 'h-[72px] p-0' : 'px-2.5 py-2 text-xs',
                  getEventStyle(event),
                )}
              >
                {hasImage ? (
                  <>
                    <div className="absolute inset-0">
                      <img src={event.coverImage ?? undefined} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-2 text-white flex flex-col justify-end h-full">
                      <div className="text-sm font-bold leading-tight line-clamp-2 shadow-sm mb-0.5">{event.title}</div>
                      <div className="text-xs opacity-90 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatHours(event.startDate, event.endDate)}
                      </div>
                    </div>

                    {event.status === 'HAPPENING' && (
                      <span className="absolute right-1 top-1 rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                        Agora
                      </span>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-medium leading-tight text-[13px]">{event.title}</span>
                    </div>
                    <div className="text-[11px] opacity-80 flex items-center gap-1">
                      {formatHours(event.startDate, event.endDate)}
                    </div>
                  </div>
                )}
              </button>
            </Tooltip>
          );
        })}
      </div>

      {showIndicator && (
        <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-card via-card/95 to-transparent pointer-events-none flex items-end justify-center rounded-b-sm z-20 pb-1">
          <ChevronDown className="h-5 w-5 text-primary" />
        </div>
      )}
    </div>
  );
}
