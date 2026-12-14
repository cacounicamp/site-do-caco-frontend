import { useEffect, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, Share2, type LucideIcon } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Tooltip } from '@/shared/ui/tooltip';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import { useToast } from '@/shared/ui/use-toast';
import { MarkdownContent } from '@/shared/components/editor/MarkdownContent';
import { Spinner } from '@/shared/components/Spinner';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { track } from '@/shared/lib/analytics';
import type { EventDetail } from '../api/eventsApi';
import { EventGallery } from '../components/EventGallery';
import { ParticipationMenu } from '../components/ParticipationMenu';
import { useEvent } from '../hooks/useEvents';
import { EVENT_STATUS, EVENT_TYPES } from '../labels';
import { formatDay, formatTime, isSameDay } from '../utils/dates';

const STATUS_CLASS = {
  SCHEDULED: 'border-info text-info',
  HAPPENING: 'border-transparent bg-success text-success-foreground animate-pulse',
  ENDED: 'border-transparent bg-secondary text-secondary-foreground',
};

const TAB_CLASS =
  'rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 py-2 font-semibold text-muted-foreground data-[state=active]:text-foreground';

interface InfoRowProps {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}

function InfoRow({ icon, title, children }: InfoRowProps) {
  const Icon = icon;

  return (
    <div className="flex items-start gap-3">
      <div className="p-2 bg-primary/10 rounded-lg shrink-0">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div>
        <h4 className="font-semibold text-sm mb-1">{title}</h4>
        <div className="text-sm text-muted-foreground leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

// O Google só permite abrir num iframe o link de "Incorporar um mapa"
const canEmbed = (url: string) => url.includes('/maps/embed');

function Details({ event, multipleDays }: { event: EventDetail; multipleDays: boolean }) {
  const { location } = event;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-muted/30 pb-4">
        <CardTitle className="text-lg">Detalhes</CardTitle>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <InfoRow icon={MapPin} title="Local">
          {location ? (
            <>
              <p>{location.name}</p>
              {location.address && <p className="text-xs mt-1">{location.address}</p>}
              {location.locationUrl && !canEmbed(location.locationUrl) && (
                <a
                  href={location.locationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-primary hover:underline"
                >
                  Ver no mapa
                </a>
              )}
            </>
          ) : (
            'Informação de local indisponível'
          )}
        </InfoRow>

        {location?.locationUrl && canEmbed(location.locationUrl) && (
          <iframe
            title="Mapa do evento"
            src={location.locationUrl}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full h-[200px] rounded-lg border bg-muted"
          />
        )}

        {multipleDays && (
          <InfoRow icon={Clock} title="Duração">
            <p>
              Início: {formatDay(event.startDate, 'long')} às {formatTime(event.startDate)}
            </p>
            <p>
              Fim: {formatDay(event.endDate, 'long')} às {formatTime(event.endDate)}
            </p>
          </InfoRow>
        )}
      </CardContent>
    </Card>
  );
}

export function EventPage() {
  // A rota só existe com slug
  const { slug = '' } = useParams();
  const { toast } = useToast();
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
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md mx-auto px-4">
          <h2 className="text-2xl font-bold text-destructive mb-2">Evento não encontrado</h2>
          <p className="text-muted-foreground">{error.message}</p>
        </div>
      </div>
    );
  }

  const multipleDays = !isSameDay(event.startDate, event.endDate);
  const hasGallery = event.gallery.length > 0;
  const { label: typeLabel, icon: TypeIcon } = EVENT_TYPES[event.type];

  const share = () => {
    if (navigator.share) {
      navigator.share({ title: event.title, url: window.location.href }).catch(() => {});
      return;
    }
    navigator.clipboard.writeText(window.location.href);
    toast({ title: 'Link copiado', description: 'O link do evento foi copiado para a área de transferência.' });
  };

  return (
    <div className="container mx-auto px-4 py-8 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-8 space-y-8">
        {event.coverImage && (
          <div className="w-full aspect-video rounded-xl overflow-hidden bg-muted border">
            <img src={event.coverImage} alt={`Capa do evento ${event.title}`} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="bg-card rounded-xl p-6 shadow-sm border">
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge variant="outline" className={STATUS_CLASS[event.status]}>
              {EVENT_STATUS[event.status]}
            </Badge>
            <Badge variant="outline">
              <TypeIcon className="w-4 h-4 mr-1" />
              {typeLabel}
            </Badge>
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 leading-tight">
            {event.title}
          </h1>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-muted-foreground text-sm md:text-base">
            <span className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              {formatDay(event.startDate, 'long')}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              {formatTime(event.startDate)}
              {!multipleDays && ` - ${formatTime(event.endDate)}`}
            </span>
          </div>
        </div>

        <Tabs defaultValue="about" className="w-full">
          <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent gap-6">
            <TabsTrigger value="about" className={TAB_CLASS}>
              Sobre o Evento
            </TabsTrigger>
            {hasGallery && (
              <TabsTrigger value="gallery" className={TAB_CLASS}>
                Galeria de Fotos e Vídeos
              </TabsTrigger>
            )}
          </TabsList>
          <TabsContent value="about" className="pt-6">
            <MarkdownContent content={event.description} />
          </TabsContent>
          {hasGallery && (
            <TabsContent value="gallery" className="pt-6">
              <EventGallery items={event.gallery} />
            </TabsContent>
          )}
        </Tabs>
      </div>

      <div className="lg:col-span-4">
        <div className="sticky top-24 space-y-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <ParticipationMenu event={event} />
              <Tooltip content="Compartilhar">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 shrink-0"
                  onClick={share}
                  aria-label="Compartilhar"
                >
                  <Share2 className="w-5 h-5" />
                </Button>
              </Tooltip>
            </div>
            <p className="px-1 text-xs text-muted-foreground leading-relaxed">
              Sua confirmação nos ajuda a estimar o público e preparar melhor o evento. 😁 <br />
              Ao selecionar <strong>"Vou participar"</strong>, enviaremos lembretes por e-mail para você não perder
              nada!
            </p>
          </div>

          <Details event={event} multipleDays={multipleDays} />
        </div>
      </div>
    </div>
  );
}
