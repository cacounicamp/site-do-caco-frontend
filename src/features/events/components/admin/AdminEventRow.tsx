import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { AdminRow, AdminThumb } from '@/shared/components/AdminList';
import { IconButton } from '@/shared/ui/icon-button';
import type { EventSummary } from '../../api/eventsApi';
import { formatSchedule } from '../../utils/dates';
import { EventTags } from '../EventTags';

interface AdminEventRowProps {
  event: EventSummary;
  onEdit: (id: string) => void;
  onDelete: (event: EventSummary) => void;
}

/** O título e o lápis editam; para o site, só o ícone que diz isso. */
export function AdminEventRow({ event, onEdit, onDelete }: AdminEventRowProps) {
  return (
    <AdminRow
      image={<AdminThumb src={event.coverImage} />}
      title={event.title}
      onEdit={() => onEdit(event.id)}
      meta={`${formatSchedule(event.startDate, event.endDate)}${event.location ? ` · ${event.location.name}` : ''}`}
      tags={<EventTags status={event.status} importance={event.importance} />}
      actions={
        <>
          <IconButton label="Ver no site" asChild>
            <a href={`/eventos/${event.slug}`} target="_blank" rel="noreferrer">
              <ExternalLink />
            </a>
          </IconButton>
          <IconButton label="Editar" onClick={() => onEdit(event.id)}>
            <Pencil />
          </IconButton>
          <IconButton
            label="Excluir"
            className="text-destructive hover:text-destructive"
            onClick={() => onDelete(event)}
          >
            <Trash2 />
          </IconButton>
        </>
      }
    />
  );
}
