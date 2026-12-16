import { useState, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { useAuth } from '@/shared/hooks/useAuth';
import { saveRedirect } from '@/shared/lib/redirect';
import type { EventDetail } from '../../api/eventsApi';
import { useMySubmissions } from '../../hooks/useGallery';
import { contributionStore, type ContributionStore } from '../../utils/contributionDraft';
import { EventGallery } from '../EventGallery';
import { ContributeDialog } from './ContributeDialog';
import { MySubmissions } from './MySubmissions';

function draftSummary(files: number, link: boolean) {
  if (files === 1) return 'Você deixou 1 arquivo preparado. Ele ainda não foi enviado.';
  if (files > 1) return `Você deixou ${files} arquivos preparados. Eles ainda não foram enviados.`;
  return link ? 'Você deixou um link preparado. Ele ainda não foi enviado.' : null;
}

/** O convite para enviar. Se a pessoa deixou um envio pela metade, ele chama para continuar. */
function Invite({ event, store }: { event: EventDetail; store: ContributionStore }) {
  const [open, setOpen] = useState(false);
  const { files, link, linkCaption } = useSyncExternalStore(store.subscribe, store.get);
  const draft = draftSummary(files.length, Boolean(link || linkCaption));

  return (
    <>
      <InviteCard
        text={
          draft ??
          (event.gallery.length === 0
            ? 'A galeria ainda está vazia. As primeiras fotos podem ser as suas.'
            : 'Mande suas fotos e vídeos do evento para a galeria.')
        }
        label={draft ? 'Continuar envio' : 'Enviar fotos ou vídeos'}
        onClick={() => setOpen(true)}
      />
      <ContributeDialog eventId={event.id} store={store} open={open} onOpenChange={setOpen} />
    </>
  );
}

function InviteCard({ text, label, onClick }: { text: string; label: string; onClick: () => void }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-rainbow-green-fill p-4 text-rainbow-green-ink sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-display font-semibold">Esteve lá?</p>
        <p className="text-sm">{text}</p>
      </div>
      <Button className="h-11 shrink-0" onClick={onClick}>
        <ImagePlus /> {label}
      </Button>
    </div>
  );
}

/** A aba de galeria de um evento: o que foi publicado, o convite para enviar e os envios de quem está vendo. */
export function EventGallerySection({ event, started }: { event: EventDetail; started: boolean }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const mine = useMySubmissions(event.id);

  const login = () => {
    saveRedirect(`/eventos/${event.slug}?aba=galeria`);
    navigate('/login');
  };

  return (
    <div className="space-y-4">
      {started &&
        (isAuthenticated && user ? (
          <Invite key={user.id} event={event} store={contributionStore(user.id, event.id)} />
        ) : (
          <InviteCard
            text="Mande suas fotos e vídeos do evento para a galeria."
            label="Entrar para enviar"
            onClick={login}
          />
        ))}

      {mine.data && <MySubmissions items={mine.data} />}

      {event.gallery.length > 0 && <EventGallery slug={event.slug} title={event.title} items={event.gallery} />}
    </div>
  );
}
