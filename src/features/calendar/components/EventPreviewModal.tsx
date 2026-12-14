import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogTitle, DialogFooter } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { MapPin, Calendar, Clock, ExternalLink } from 'lucide-react';
import { EVENT_STATUS, formatDay, formatTime, isSameDay, type EventSummary } from '@/features/events';
import { cn } from '@/shared/lib/utils';

interface EventPreviewModalProps {
  event: EventSummary | null;
  open: boolean;
  onClose: () => void;
}

export function EventPreviewModal({ event, open, onClose }: EventPreviewModalProps) {
  const navigate = useNavigate();

  if (!event) return null;

  const handleViewDetails = () => {
    navigate(`/eventos/${event.slug}`);
    onClose();
  };

  const statusBadge = event.status !== 'SCHEDULED' && (
    <Badge
      variant={event.status === 'ENDED' ? 'secondary' : 'default'}
      className={cn(event.status === 'HAPPENING' && 'bg-success animate-pulse border-0')}
    >
      {EVENT_STATUS[event.status]}
    </Badge>
  );
  const multiDay = !isSameDay(event.startDate, event.endDate);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-0 gap-0" aria-describedby={undefined}>
        {/* Imagem de capa */}
        {event.coverImage && (
          <div className="relative w-full aspect-[4/3] overflow-hidden bg-muted">
            <img src={event.coverImage} alt={event.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute top-4 right-4 flex gap-2">{statusBadge}</div>
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <DialogTitle className="text-2xl font-bold leading-tight shadow-sm">{event.title}</DialogTitle>
            </div>
          </div>
        )}

        <div className="p-6 space-y-6">
          {!event.coverImage && statusBadge && <div className="flex">{statusBadge}</div>}

          {!event.coverImage && <DialogTitle className="text-2xl font-bold">{event.title}</DialogTitle>}

          <div className="grid gap-4">
            {/* Date & Time */}
            <div className="flex items-start gap-3 text-sm">
              <Calendar className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-medium">
                  {formatDay(event.startDate, 'long')}
                  {multiDay && ` - ${formatDay(event.endDate, 'long')}`}
                </div>
                <div className="text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatTime(event.startDate)}
                  {!multiDay && ` - ${formatTime(event.endDate)}`}
                </div>
              </div>
            </div>

            {/* Location */}
            {event.location && (
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">Localização</div>
                  <div className="text-muted-foreground">{event.location.name}</div>
                  {event.location.address && (
                    <div className="text-muted-foreground text-xs">{event.location.address}</div>
                  )}
                  {event.location.locationUrl && (
                    <a
                      href={event.location.locationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline text-xs inline-flex items-center gap-1 mt-1"
                    >
                      Ver no mapa <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button variant="outline" onClick={onClose}>
              Fechar
            </Button>
            <Button onClick={handleViewDetails}>Ver Detalhes Completos</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
