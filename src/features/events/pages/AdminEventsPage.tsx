import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ChoiceChips } from '@/shared/ui/choice-chips';
import { SearchInput } from '@/shared/ui/search-input';
import { Button } from '@/shared/ui/button';
import { MissingRecord } from '@/shared/components/MissingRecord';
import { useEditRoute } from '@/shared/hooks/useEditRoute';
import { useDiscardChanges } from '@/shared/hooks/useUnsavedChanges';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import { StoredDraftAlert } from '@/shared/components/form/StoredDraftAlert';
import { useAuth } from '@/shared/hooks/useAuth';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import type { EventSummary } from '../api/eventsApi';
import { AdminEventCard } from '../components/admin/AdminEventCard';
import { EventForm } from '../components/admin/EventForm';
import { useDeleteEvent, useEventToEdit, useManagedEvents } from '../hooks/useEvents';
import { EVENT_IMPORTANCE, EVENT_TYPES } from '../labels';
import { eventDraftKey } from '../schemas/eventSchema';
import { LoadError } from '@/shared/components/LoadError';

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

  return <MissingRecord message={`Erro ao carregar o evento: ${error.message}`} onBack={onClose} />;
}

export function AdminEventsPage() {
  usePageTitle('Gerenciar Eventos');
  const { user } = useAuth();
  const events = useManagedEvents();
  const deleteEvent = useDeleteEvent();
  const { editing, create, edit, close } = useEditRoute('/admin/eventos');
  const discard = useDiscardChanges();
  const [deleting, setDeleting] = useState<EventSummary | null>(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ period: 'UPCOMING', type: 'ALL', importance: 'ALL' });

  const deleteAndClose = (id: string) =>
    deleteEvent.mutate(id, {
      onSuccess: () => {
        discard();
        close();
      },
    });

  if (editing === null) return <EventForm onClose={close} />;
  if (editing) return <EditEvent key={editing} id={editing} onClose={close} onDelete={deleteAndClose} />;

  const visible = (events.data ?? []).filter((event) => matches(event, search, filters));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Gerenciar Eventos</h1>
        <Button onClick={() => create()}>
          <Plus className="w-4 h-4" /> Novo Evento
        </Button>
      </div>

      <StoredDraftAlert
        draftKey={eventDraftKey(user?.id)}
        message="Você tem um evento não finalizado salvo."
        onContinue={() => create()}
      />

      <div className="space-y-4">
        <SearchInput
          aria-label="Buscar eventos"
          placeholder="Buscar por título, local ou endereço..."
          value={search}
          onChange={setSearch}
          className="max-w-md"
        />

        <div className="flex flex-col gap-3">
          {FILTERS.map(({ key, label, options }) => (
            <div key={key} className="flex flex-wrap gap-2 items-center">
              <span className="text-xs font-semibold text-muted-foreground uppercase mr-2 w-20">{label}:</span>
              <ChoiceChips
                options={options}
                value={filters[key]}
                onChange={(value) => setFilters((current) => ({ ...current, [key]: value }))}
              />
            </div>
          ))}
        </div>
      </div>

      {events.isPending ? (
        <Spinner className="py-20" />
      ) : events.error && !events.data ? (
        <LoadError message={`Erro ao carregar eventos: ${events.error.message}`} onRetry={events.refetch} />
      ) : visible.length === 0 ? (
        <p className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
          Nenhum evento encontrado com os filtros selecionados.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {visible.map((event) => (
            <AdminEventCard key={event.id} event={event} onEdit={edit} onDelete={setDeleting} />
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
