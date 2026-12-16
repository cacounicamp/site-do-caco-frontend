import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { happensInMonth, useMonthEvents, type EventSummary } from '@/features/events';
import { Spinner } from '@/shared/components/Spinner';
import { LoadError } from '@/shared/components/LoadError';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { CalendarHeader } from '../components/CalendarHeader';
import { EventPreviewModal } from '../components/EventPreviewModal';
import { MobileCalendarView } from '../components/MobileCalendarView';
import { MonthGrid } from '../components/MonthGrid';

/** `?mes=2026-03`; sem ele, ou se não fizer sentido, o mês atual. */
function monthFrom(param: string | null) {
  const [, year, month] = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(param ?? '') ?? [];
  const today = new Date();
  return year ? new Date(Number(year), Number(month) - 1, 1) : new Date(today.getFullYear(), today.getMonth(), 1);
}

const monthParam = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

export function CalendarPage() {
  usePageTitle('Calendário');
  // O mês fica no endereço: voltar de um evento devolve ao mesmo lugar
  const [params, setParams] = useSearchParams();
  const currentDate = monthFrom(params.get('mes'));
  const [selectedEvent, setSelectedEvent] = useState<EventSummary | null>(null);
  const {
    data: events,
    error,
    isPending,
    refetch,
  } = useMonthEvents(currentDate.getFullYear(), currentDate.getMonth() + 1);

  // Sempre o dia 1: somar um mês a 31 de janeiro cairia em março
  const changeMonth = (delta: number, date?: Date) => {
    const next = date ?? new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1);
    setParams({ mes: monthParam(next) }, { replace: true });
  };

  if (isPending) {
    return <Spinner className="min-h-[60vh]" />;
  }

  return (
    <div className="container py-8">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h1 className="text-3xl font-bold">Calendário</h1>
        <Link to="/eventos" className="text-sm text-primary hover:underline">
          Todos os eventos
        </Link>
      </div>

      <CalendarHeader currentDate={currentDate} onChangeMonth={changeMonth} />

      {!events ? (
        <LoadError message={error.message} onRetry={refetch} />
      ) : (
        <>
          <div className="hidden lg:block">
            <MonthGrid currentDate={currentDate} events={events} onEventClick={setSelectedEvent} />
          </div>
          <div className="lg:hidden">
            <MobileCalendarView
              // O backend manda também uma semana de cada mês vizinho
              events={events.filter((event) =>
                happensInMonth(event.startDate, event.endDate, currentDate.getFullYear(), currentDate.getMonth()),
              )}
              onNextMonth={() => changeMonth(1)}
            />
          </div>
        </>
      )}

      <EventPreviewModal event={selectedEvent} open={!!selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}
