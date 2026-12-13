import { EventCard } from './EventCard';
import { Calendar } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { Badge } from '@/shared/ui/badge';

/** Agenda em lista, para telas pequenas. */
export function MobileCalendarView({ events }) {
  // Cada evento aparece uma vez, no dia em que começa
  const eventsByDate = {};
  [...events]
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
    .forEach((event) => {
      const dateKey = new Date(event.startDate).toDateString();
      (eventsByDate[dateKey] ??= []).push(event);
    });
  const sortedDates = Object.keys(eventsByDate);

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="bg-muted rounded-full p-6 mb-4">
            <Calendar className="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-1">Sem eventos</h3>
        <p className="text-muted-foreground max-w-xs">
          Nenhum evento encontrado para este mês.
        </p>
      </div>
    );
  }
  
  return (
    <div className="space-y-8 pb-10">
      {sortedDates.map(dateStr => {
        const dateEvents = eventsByDate[dateStr];
        const date = new Date(dateStr);
        const isToday = date.toDateString() === new Date().toDateString();
        
        return (
          <div key={dateStr} className="space-y-4">
            {/* Date Header */}
            <div className="flex items-center gap-3">
               <div className={cn(
                  "flex flex-col items-center justify-center w-12 h-14 rounded-lg bg-card border shadow-sm shrink-0",
                  isToday && "bg-primary text-primary-foreground border-primary"
               )}>
                  <span className="text-xs font-medium uppercase opacity-80">
                      {date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                  </span>
                  <span className="text-xl font-bold">
                      {date.getDate()}
                  </span>
               </div>
               
               <div className="flex flex-col">
                  {isToday && (
                      <span className="text-sm font-semibold text-primary uppercase tracking-wider">Hoje</span>
                  )}
                  <h3 className="text-lg font-semibold capitalize leading-none">
                      {date.toLocaleDateString('pt-BR', { weekday: 'long' })}
                  </h3>
               </div>
            </div>
            
            {/* Events Grid for this date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-0 md:pl-16">
              {dateEvents.map(event => (
                <div key={event.id} className="w-full">
                    <EventCard event={event} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
