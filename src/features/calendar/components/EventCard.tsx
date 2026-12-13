import { Link } from 'react-router-dom';
import { Card } from '@/shared/ui/card';
import { Badge } from '@/shared/ui/badge';
import { Calendar, MapPin } from 'lucide-react';
import { EVENT_STATUS, EVENT_TYPES, formatDay } from '@/features/events';
import { cn } from '@/shared/lib/utils';
import type { Schema } from '@/shared/types/schemas';

// Agendado é o caso comum e não ganha selo
const STATUS_BADGE: Partial<Record<Schema<'EventSummaryDTO'>['status'], { label: string; color: string }>> = {
  HAPPENING: { label: EVENT_STATUS.HAPPENING, color: 'bg-green-500 animate-pulse text-white' },
  ENDED: { label: EVENT_STATUS.ENDED, color: 'bg-muted text-muted-foreground' },
};

export function EventCard({ event, className }: { event: Schema<'EventSummaryDTO'>; className?: string }) {
  const statusConfig = STATUS_BADGE[event.status];
  const { label: typeLabel, icon: TypeIcon } = EVENT_TYPES[event.type];

  return (
    <Link to={`/eventos/${event.slug}`}>
      <Card className={cn('overflow-hidden hover:shadow-lg transition-all duration-300 h-full group', className)}>
        {event.coverImage && (
          <div className="relative h-48 overflow-hidden">
            <img
              src={event.coverImage}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-2 right-2 flex gap-2">
              {statusConfig && (
                <Badge className={cn('text-xs font-medium border-0 shadow-sm', statusConfig.color)}>
                  {statusConfig.label}
                </Badge>
              )}
            </div>
          </div>
        )}

        <div className="p-4 space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 mb-2">
              <Badge
                variant="secondary"
                className="text-[10px] px-2 py-0 h-5 flex items-center gap-1 font-medium bg-secondary/50 text-secondary-foreground"
              >
                <TypeIcon className="h-3 w-3" />
                {typeLabel}
              </Badge>
              {!event.coverImage && statusConfig && (
                <Badge className={cn('text-[10px] h-5 border-0', statusConfig.color)}>{statusConfig.label}</Badge>
              )}
            </div>
            <h3 className="font-bold text-lg leading-tight line-clamp-2 text-foreground group-hover:text-primary transition-colors">
              {event.title}
            </h3>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-primary/70" />
              <span>{formatDay(event.startDate)}</span>
            </div>

            {event.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-primary/70" />
                <span className="line-clamp-1">{event.location.name}</span>
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
