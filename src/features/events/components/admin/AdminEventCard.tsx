import { CalendarIcon, Edit2, ExternalLink, Image as ImageIcon, MapPin, Trash2 } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/shared/ui/card';
import { Tooltip } from '@/shared/ui/tooltip';
import type { EventSummary } from '../../api/eventsApi';
import { EVENT_STATUS, EVENT_TYPES } from '../../labels';
import { formatDay, formatTime } from '../../utils/dates';

const STATUS_VARIANT = { HAPPENING: 'default', SCHEDULED: 'secondary', ENDED: 'outline' } as const;

interface AdminEventCardProps {
  event: EventSummary;
  onEdit: (id: string) => void;
  onDelete: (event: EventSummary) => void;
}

export function AdminEventCard({ event, onEdit, onDelete }: AdminEventCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
      <a
        href={`/eventos/${event.slug}`}
        target="_blank"
        rel="noreferrer"
        className="group relative block aspect-video bg-muted overflow-hidden"
      >
        {event.coverImage ? (
          <img src={event.coverImage} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="w-full h-full flex items-center justify-center flex-col text-muted-foreground/40">
            <ImageIcon className="h-10 w-10 mb-2" />
            <span className="text-xs">Sem capa</span>
          </span>
        )}
        <Badge variant={STATUS_VARIANT[event.status]} className="absolute top-2 right-2 uppercase text-[10px]">
          {EVENT_STATUS[event.status]}
        </Badge>
        <span className="absolute bottom-2 right-2 bg-background/80 text-xs px-2 py-1 rounded-full flex items-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
          <ExternalLink className="w-3 h-3 mr-1" /> Ver no site
        </span>
      </a>

      <CardHeader className="p-4 pb-2">
        <Tooltip content={event.title}>
          <h3 className="font-bold text-lg leading-tight line-clamp-2 mb-2">{event.title}</h3>
        </Tooltip>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="text-[10px] px-1.5 h-5">
            {EVENT_TYPES[event.type].label}
          </Badge>
          {event.importance === 'MAJOR' && (
            <Badge variant="destructive" className="text-[10px] px-1.5 h-5">
              ★ Importante
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-4 py-2 flex-1 space-y-2 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 shrink-0" />
          {formatDay(event.startDate)} • {formatTime(event.startDate)}
        </p>
        {event.location && (
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="line-clamp-1">{event.location.name}</span>
          </p>
        )}
      </CardContent>

      <CardFooter className="p-3 border-t gap-2 justify-end">
        <Button variant="secondary" size="sm" onClick={() => onEdit(event.id)}>
          <Edit2 className="w-3 h-3" /> Editar
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:text-destructive"
          onClick={() => onDelete(event)}
          aria-label={`Excluir ${event.title}`}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
