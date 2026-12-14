import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogTitle, DialogFooter } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import { MapPin, Calendar, ExternalLink } from 'lucide-react';
import { EventTags, formatSchedule, type EventSummary } from '@/features/events';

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

  const tags = <EventTags status={event.status} importance={event.importance} />;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-0 gap-0" aria-describedby={undefined}>
        {/* Imagem de capa */}
        {event.coverImage && (
          <div className="relative w-full aspect-[4/3] overflow-hidden bg-muted">
            <img src={event.coverImage} alt={event.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute left-4 top-4">{tags}</div>
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <DialogTitle className="text-2xl font-bold leading-tight shadow-sm">{event.title}</DialogTitle>
            </div>
          </div>
        )}

        <div className="p-6 space-y-6">
          {!event.coverImage && tags}

          {!event.coverImage && <DialogTitle className="text-2xl font-bold">{event.title}</DialogTitle>}

          <div className="grid gap-4">
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-5 w-5 shrink-0 text-muted-foreground" />
              <span className="font-medium">{formatSchedule(event.startDate, event.endDate)}</span>
            </div>

            {/* Location */}
            {event.location && (
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">{event.location.name}</div>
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

          <DialogFooter className="pt-2">
            <Button onClick={handleViewDetails}>Ver detalhes</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
