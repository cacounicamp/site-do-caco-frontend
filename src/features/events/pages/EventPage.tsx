import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarPlus, MapPin, Share2 } from 'lucide-react';
import { MarkdownContent } from '@/shared/components/editor/MarkdownContent';
import { EmptyState } from '@/shared/components/EmptyState';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { useShare } from '@/shared/hooks/useShare';
import { track } from '@/shared/lib/analytics';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { IconButton } from '@/shared/ui/icon-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import type { EventDetail } from '../api/eventsApi';
import { DateBlock } from '../components/DateBlock';
import { EventGallery } from '../components/EventGallery';
import { EventTags } from '../components/EventTags';
import { ParticipationMenu } from '../components/ParticipationMenu';
import { useEvent } from '../hooks/useEvents';
import { downloadCalendarFile } from '../utils/calendarFile';
import { formatSchedule } from '../utils/dates';

const TAB_CLASS =
  'rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-2 font-semibold text-muted-foreground data-[state=active]:text-foreground';

// O Google só permite abrir num iframe o link de "Incorporar um mapa"
const canEmbed = (url: string) => url.includes('/maps/embed');

function LocationDetails({ location }: { location: NonNullable<EventDetail['location']> }) {
  const url = location.locationUrl;

  return (
    <section className="space-y-2 rounded-xl border bg-card p-4">
      <h2 className="font-bold">{location.name}</h2>
      {location.address && <p className="text-sm text-muted-foreground">{location.address}</p>}
      {url &&
        (canEmbed(url) ? (
          <iframe
            title="Mapa do evento"
            src={url}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[240px] w-full rounded-lg border bg-muted"
          />
        ) : (
          <a href={url} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">
            Ver no mapa
          </a>
        ))}
    </section>
  );
}

export function EventPage() {
  // A rota só existe com slug
  const { slug = '' } = useParams();
  const share = useShare();
  const { data: event, error, isPending } = useEvent(slug);
  usePageTitle(event?.title ?? 'Evento');

  const eventId = event?.id;
  const eventTitle = event?.title;
  useEffect(() => {
    if (eventId) track('VIEW_EVENT', { eventId, eventTitle, slug });
  }, [eventId, eventTitle, slug]);

  if (isPending) {
    return <Spinner className="min-h-[60vh]" />;
  }

  if (!event) {
    return (
      <EmptyState
        as="h1"
        title="Evento não encontrado"
        className="min-h-[60vh] justify-center"
        action={
          <Button asChild>
            <Link to="/calendario">Ver o calendário</Link>
          </Button>
        }
      >
        {error.message}
      </EmptyState>
    );
  }

  const { location } = event;
  const addToCalendar = () =>
    downloadCalendarFile(
      {
        title: event.title,
        startDate: event.startDate,
        endDate: event.endDate,
        location: location?.name,
        url: window.location.href,
      },
      slug,
    );

  const reminder = 'Quem marca “Vou participar” recebe lembretes por e-mail.';
  // O texto embaixo da arte e o mapa embaixo das informações
  const about = (
    <div className="space-y-8 lg:grid lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-8 lg:space-y-0">
      <MarkdownContent content={event.description} />
      {location && <LocationDetails location={location} />}
      <p className="text-sm text-muted-foreground lg:hidden">{reminder}</p>
    </div>
  );

  return (
    <div className="container py-6">
      <Link
        to={`/calendario?mes=${event.startDate.slice(0, 7)}`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Calendário
      </Link>

      {/* No computador, a arte à esquerda; no celular, ela vem depois das informações */}
      <header
        className={cn(
          'mb-8 flex flex-col gap-6',
          event.coverImage && 'lg:grid lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-8',
        )}
      >
        <div className="space-y-4">
          <EventTags status={event.status} importance={event.importance} />
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">{event.title}</h1>
          <div className="flex items-center gap-3">
            <DateBlock date={event.startDate} />
            <div className="min-w-0">
              <p className="font-bold">{formatSchedule(event.startDate, event.endDate)}</p>
              {location && (
                <p className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  {location.name}
                </p>
              )}
            </div>
          </div>
          <div className="hidden lg:flex">
            <ParticipationMenu event={event} />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1 max-md:h-11" onClick={addToCalendar}>
              <CalendarPlus /> Adicionar à agenda
            </Button>
            <IconButton label="Compartilhar" variant="outline" onClick={() => share(event.title)}>
              <Share2 />
            </IconButton>
          </div>
          <p className="hidden text-sm text-muted-foreground lg:block">{reminder}</p>
        </div>

        {event.coverImage && (
          <img
            src={event.coverImage}
            alt={`Capa do evento ${event.title}`}
            className="aspect-[4/3] w-full rounded-xl border bg-muted object-cover lg:order-first"
          />
        )}
      </header>

      {event.gallery.length > 0 ? (
        <Tabs defaultValue="about">
          <TabsList className="h-auto w-full justify-start gap-6 rounded-none border-b bg-transparent p-0">
            <TabsTrigger value="about" className={TAB_CLASS}>
              Sobre
            </TabsTrigger>
            <TabsTrigger value="gallery" className={TAB_CLASS}>
              Galeria
            </TabsTrigger>
          </TabsList>
          <TabsContent value="about" className="pt-4">
            {about}
          </TabsContent>
          <TabsContent value="gallery" className="pt-4">
            <EventGallery title={event.title} items={event.gallery} />
          </TabsContent>
        </Tabs>
      ) : (
        about
      )}

      {/* No celular o botão acompanha a rolagem */}
      <div className="sticky bottom-0 -mx-4 mt-6 flex border-t bg-card px-4 py-3 lg:hidden">
        <ParticipationMenu event={event} />
      </div>
    </div>
  );
}
