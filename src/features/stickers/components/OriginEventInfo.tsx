import { Calendar, MapPin } from 'lucide-react';

import type { Sticker } from '../api/stickersApi';
export function OriginEventInfo({ event }: { event: Sticker['originEvent'] }) {
  if (!event) return null;

  return (
    <div className="rounded-lg border bg-muted/40 p-3 space-y-1 text-sm">
      <p className="text-xs font-medium text-muted-foreground">Evento de origem</p>
      <p className="font-semibold">{event.title}</p>
      {event.location && (
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="w-3 h-3" />
          {event.location.name}
        </p>
      )}
      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <Calendar className="w-3 h-3" />
        {new Date(event.startDate).toLocaleDateString('pt-BR')}
      </p>
    </div>
  );
}
