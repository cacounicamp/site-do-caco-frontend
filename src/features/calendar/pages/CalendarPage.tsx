import { useState } from 'react';
import { useMonthEvents } from '@/features/events';
import { Button } from '@/shared/ui/button';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import type { Schema } from '@/shared/types/schemas';
import { CalendarHeader } from '../components/CalendarHeader';
import { EventPreviewModal } from '../components/EventPreviewModal';
import { MobileCalendarView } from '../components/MobileCalendarView';
import { MonthGrid } from '../components/MonthGrid';

export function CalendarPage() {
  usePageTitle('Calendário');
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedEvent, setSelectedEvent] = useState<Schema<'EventSummaryDTO'> | null>(null);
  const {
    data: events,
    error,
    isPending,
    refetch,
  } = useMonthEvents(currentDate.getFullYear(), currentDate.getMonth() + 1);

  // Sempre o dia 1: somar um mês a 31 de janeiro cairia em março
  const changeMonth = (delta: number, date?: Date) =>
    setCurrentDate((current) => date ?? new Date(current.getFullYear(), current.getMonth() + delta, 1));

  if (isPending) {
    return <Spinner className="min-h-[60vh]" />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Calendário</h1>
        <p className="text-muted-foreground">Confira as datas importantes e atividades do CACo</p>
      </div>

      <CalendarHeader currentDate={currentDate} onChangeMonth={changeMonth} />

      {!events ? (
        <div className="space-y-3 py-12 text-center">
          <p role="alert" className="text-destructive">
            Erro ao carregar eventos: {error.message}
          </p>
          <Button variant="outline" onClick={() => refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <>
          <div className="hidden lg:block">
            <MonthGrid currentDate={currentDate} events={events} onEventClick={setSelectedEvent} />
          </div>
          <div className="lg:hidden">
            <MobileCalendarView events={events} />
          </div>
        </>
      )}

      <EventPreviewModal event={selectedEvent} open={!!selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}
