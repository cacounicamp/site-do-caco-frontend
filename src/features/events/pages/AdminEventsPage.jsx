import { useState, useSyncExternalStore } from 'react';
import { PenTool, Plus, Search, Trash2, X } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Spinner } from '@/shared/components/Spinner';
import { useAuth } from '@/shared/contexts/AuthContext';
import { hasStoredDraft, removeStoredDraft } from '@/shared/hooks/useDraft';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cn } from '@/shared/lib/utils';
import { AdminEventCard } from '../components/AdminEventCard';
import { EventForm } from '../components/EventForm';
import { useDeleteEvent, useEventToEdit, useManagedEvents } from '../hooks/useEvents';
import { EVENT_IMPORTANCE, EVENT_TYPES } from '../labels';
import { eventDraftKey } from '../schemas/eventSchema';

const FILTERS = [
  { key: 'period', label: 'Período', options: [['ALL', 'Todos'], ['UPCOMING', 'Próximos'], ['PAST', 'Passados']] },
  { key: 'type', label: 'Tipo', options: [['ALL', 'Todos'], ...Object.entries(EVENT_TYPES).map(([value, type]) => [value, type.label])] },
  { key: 'importance', label: 'Destaque', options: [['ALL', 'Todos'], ...Object.entries(EVENT_IMPORTANCE)] },
];

function matches(event, search, filters) {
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

// O localStorage não avisa mudanças na própria aba; basta ler ao montar
const noSubscription = () => () => {};

function DraftAlert({ onContinue }) {
  const { user } = useAuth();
  // Conferido de novo depois de montar, quando o formulário que acabou de fechar já gravou o rascunho
  const stored = useSyncExternalStore(noSubscription, () => hasStoredDraft(eventDraftKey(user?.id)));
  const [discarded, setDiscarded] = useState(false);
  const visible = stored && !discarded;

  if (!visible) return null;

  const discard = () => {
    removeStoredDraft(eventDraftKey(user?.id));
    setDiscarded(true);
  };

  return (
    <Alert>
      <PenTool className="h-4 w-4" />
      <AlertTitle>Rascunho encontrado</AlertTitle>
      <AlertDescription className="flex flex-wrap items-center justify-between gap-2 mt-2">
        <span>Você tem um evento não finalizado salvo.</span>
        <span className="flex gap-2">
          <Button variant="outline" size="sm" onClick={discard}>
            <Trash2 className="w-3 h-3" /> Descartar
          </Button>
          <Button size="sm" onClick={onContinue}>Continuar editando</Button>
        </span>
      </AlertDescription>
    </Alert>
  );
}

function EditEvent({ id, onClose, onDelete }) {
  const { data, error } = useEventToEdit(id);

  if (data) return <EventForm event={data} onClose={onClose} onDelete={onDelete} />;
  if (!error) return <Spinner className="py-20" />;

  return (
    <div className="space-y-3 py-12 text-center">
      <p role="alert" className="text-destructive">Erro ao carregar o evento: {error.message}</p>
      <Button variant="outline" onClick={onClose}>Voltar</Button>
    </div>
  );
}

export function AdminEventsPage() {
  usePageTitle('Gerenciar Eventos');
  const events = useManagedEvents();
  const deleteEvent = useDeleteEvent();
  // undefined: lista; null: criando; id: editando
  const [editing, setEditing] = useState(undefined);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ period: 'UPCOMING', type: 'ALL', importance: 'ALL' });

  const close = () => setEditing(undefined);
  const deleteAndClose = (id) => deleteEvent.mutate(id, { onSuccess: close });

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

      <DraftAlert onContinue={() => setEditing(null)} />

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
            <button type="button" onClick={() => setSearch('')} aria-label="Limpar busca" className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {FILTERS.map(({ key, label, options }) => (
            <div key={key} className="flex flex-wrap gap-2 items-center">
              <span className="text-xs font-semibold text-muted-foreground uppercase mr-2 w-20">{label}:</span>
              {options.map(([value, text]) => (
                <button key={value} type="button" aria-pressed={filters[key] === value} onClick={() => setFilters((current) => ({ ...current, [key]: value }))}>
                  <Badge
                    variant={filters[key] === value ? 'default' : 'outline'}
                    className={cn('cursor-pointer px-4 py-1.5 text-sm', filters[key] !== value && 'text-muted-foreground hover:bg-muted')}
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
          <p role="alert" className="text-destructive">Erro ao carregar eventos: {events.error.message}</p>
          <Button variant="outline" onClick={() => events.refetch()}>Tentar novamente</Button>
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
        onConfirm={() => deleteEvent.mutate(deleting.id)}
      />
    </div>
  );
}
