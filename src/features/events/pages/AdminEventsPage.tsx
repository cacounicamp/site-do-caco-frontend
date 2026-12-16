import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { LineTabsList, LineTabsTrigger, Tabs } from '@/shared/ui/tabs';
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
import { AdminList } from '@/shared/components/AdminList';
import { AdminEventRow } from '../components/admin/AdminEventRow';
import { EventForm } from '../components/admin/EventForm';
import { EventsAdminTabs } from '../components/admin/EventsAdminTabs';
import { useDeleteEvent, useEventToEdit, useManagedEvents } from '../hooks/useEvents';
import { EVENT_IMPORTANCE } from '../labels';
import { eventDraftKey } from '../schemas/eventSchema';
import { LoadError } from '@/shared/components/LoadError';

interface Filters {
  period: string;
  importance: string;
}

const PERIODS = [
  ['UPCOMING', 'Próximos'],
  ['PAST', 'Passados'],
  ['ALL', 'Todos'],
];

const IMPORTANCES = [['ALL', 'Qualquer destaque'], ...Object.entries(EVENT_IMPORTANCE)];

function matches(event: EventSummary, search: string, filters: Filters) {
  const text = search.toLowerCase();
  const found = [event.title, event.location?.name, event.location?.address].some((value) =>
    value?.toLowerCase().includes(text),
  );
  return (
    found &&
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
  const [filters, setFilters] = useState({ period: 'UPCOMING', importance: 'ALL' });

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
        <h1 className="text-3xl font-bold">Eventos</h1>
        <Button onClick={() => create()}>
          <Plus className="w-4 h-4" /> Novo evento
        </Button>
      </div>

      <EventsAdminTabs />

      <StoredDraftAlert
        draftKey={eventDraftKey(user?.id)}
        message="Você tem um evento não finalizado salvo."
        onContinue={() => create()}
      />

      {/* Uma linha para achar, outra para escolher o período */}
      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchInput
            aria-label="Buscar eventos"
            placeholder="Buscar por título, local ou endereço..."
            value={search}
            onChange={setSearch}
            className="sm:flex-1"
          />
          <Select
            value={filters.importance}
            // O Radix emite '' quando a lista muda: não é uma escolha
            onValueChange={(importance) => importance && setFilters({ ...filters, importance })}
          >
            <SelectTrigger aria-label="Filtrar por destaque" className="sm:w-52">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {IMPORTANCES.map(([value, text]) => (
                <SelectItem key={value} value={value}>
                  {text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Tabs value={filters.period} onValueChange={(period) => setFilters({ ...filters, period })}>
          <LineTabsList>
            {PERIODS.map(([value, text]) => (
              <LineTabsTrigger key={value} value={value}>
                {text}
              </LineTabsTrigger>
            ))}
          </LineTabsList>
        </Tabs>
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
        <AdminList>
          {visible.map((event) => (
            <AdminEventRow key={event.id} event={event} onEdit={edit} onDelete={setDeleting} />
          ))}
        </AdminList>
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
