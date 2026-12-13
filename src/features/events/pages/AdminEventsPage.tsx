import { useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import { StoredDraftAlert } from '@/shared/components/StoredDraftAlert';
import { useAuth } from '@/shared/hooks/useAuth';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cn } from '@/shared/lib/utils';
import type { EventSummary } from '../api/eventsApi';
import { AdminEventCard } from '../components/AdminEventCard';
import { EventForm } from '../components/EventForm';
import { useDeleteEvent, useEventToEdit, useManagedEvents } from '../hooks/useEvents';
import { EVENT_IMPORTANCE, EVENT_TYPES } from '../labels';
import { eventDraftKey } from '../schemas/eventSchema';

interface Filters {
  period: string;
  type: string;
  importance: string;
}

const FILTERS: { key: keyof Filters; label: string; options: [value: string, text: string][] }[] = [
  {
    key: 'period',
    label: 'Período',
    options: [
      ['ALL', 'Todos'],
      ['UPCOMING', 'Próximos'],
      ['PAST', 'Passados'],
    ],
  },
  {
    key: 'type',
    label: 'Tipo',
    options: [
      ['ALL', 'Todos'],
      ...Object.entries(EVENT_TYPES).map(([value, type]): [string, string] => [value, type.label]),
    ],
  },
  { key: 'importance', label: 'Destaque', options: [['ALL', 'Todos'], ...Object.entries(EVENT_IMPORTANCE)] },
];

function matches(event: EventSummary, search: string, filters: Filters) {
  const text = search.toLowerCase();
  const found = [event.title, event.location?.name, event.location?.address].some((value) =>
    value?.toLowerCase().includes(text),
  );
  return (
    found &&
    (filters.type === 'ALL' || event.type === filters.type) &&
    (filters.importance === 'ALL' || event.importance === filters.importance) &&
    (filters.period === 'ALL' || (filters.period === 'PAST') === (event.status === 'ENDED'))
  );
}

interface EditEventProps {
  id: string;
  onClose: () => void;
  onDelete: (id: string) => void;
}

function EditEvent({ id, onClose, onDelete }: EditEventProps) {
  const { data, error } = useEventToEdit(id);

  if (data) return <EventForm event={data} onClose={onClose} onDelete={onDelete} />;
  if (!error) return <Spinner className="py-20" />;

  return (
    <div className="space-y-3 py-12 text-center">
      <p role="alert" className="text-destructive">
        Erro ao carregar o evento: {error.message}
      </p>
      <Button variant="outline" onClick={onClose}>
        Voltar
      </Button>
    </div>
  );
}

export function AdminEventsPage() {
  usePageTitle('Gerenciar Eventos');
  const { user } = useAuth();
  const events = useManagedEvents();
  const deleteEvent = useDeleteEvent();
  // undefined: lista; null: criando; id: editando
  const [editing, setEditing] = useState<string | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<EventSummary | null>(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ period: 'UPCOMING', type: 'ALL', importance: 'ALL' });

  const close = () => setEditing(undefined);
  const deleteAndClose = (id: string) => deleteEvent.mutate(id, { onSuccess: close });

  if (editing === null) return <EventForm onClose={close} />;
  if (editing) return <EditEvent id={editing} onClose={close} onDelete={deleteAndClose} />;

  const visible = (events.data ?? []).filter((event) => matches(event, search, filters));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Gerenciar Eventos</h1>
        <Button onClick={() => setEditing(null)}>
          <Plus className="w-4 h-4" /> Novo Evento
        </Button>
      </div>

      <StoredDraftAlert
        draftKey={eventDraftKey(user?.id)}
        message="Você tem um evento não finalizado salvo."
        onContinue={() => setEditing(null)}
      />

      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            aria-label="Buscar eventos"
            placeholder="Buscar por título, local ou endereço..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Limpar busca"
              className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {FILTERS.map(({ key, label, options }) => (
            <div key={key} className="flex flex-wrap gap-2 items-center">
              <span className="text-xs font-semibold text-muted-foreground uppercase mr-2 w-20">{label}:</span>
              {options.map(([value, text]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={filters[key] === value}
                  onClick={() => setFilters((current) => ({ ...current, [key]: value }))}
                >
                  <Badge
                    variant={filters[key] === value ? 'default' : 'outline'}
                    className={cn(
                      'cursor-pointer px-4 py-1.5 text-sm',
                      filters[key] !== value && 'text-muted-foreground hover:bg-muted',
                    )}
                  >
                    {text}
                  </Badge>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {events.isPending ? (
        <Spinner className="py-20" />
      ) : events.error && !events.data ? (
        <div className="space-y-3 py-12 text-center">
          <p role="alert" className="text-destructive">
            Erro ao carregar eventos: {events.error.message}
          </p>
          <Button variant="outline" onClick={() => events.refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : visible.length === 0 ? (
        <p className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
          Nenhum evento encontrado com os filtros selecionados.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {visible.map((event) => (
            <AdminEventCard key={event.id} event={event} onEdit={setEditing} onDelete={setDeleting} />
          ))}
        </div>
      )}

      <ConfirmDeleteDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir evento?"
        description={`Tem certeza que deseja excluir "${deleting?.title}"? Essa ação não pode ser desfeita.`}
        onConfirm={() => deleting && deleteEvent.mutate(deleting.id)}
      />
    </div>
  );
}
