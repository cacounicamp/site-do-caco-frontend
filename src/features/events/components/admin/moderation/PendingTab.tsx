import { useState } from 'react';
import { Check, CheckCheck, EyeOff, MessageSquareText, X } from 'lucide-react';
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog';
import { Pager } from '@/shared/components/Pager';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import type { ModerationItem } from '../../../api/galleryApi';
import { usePendingItems, useReview } from '../../../hooks/useGallery';
import { Masonry } from '../../Masonry';
import { MediaThumb } from '../../MediaThumb';
import { Paged } from './Paged';
import { ReviewDialog } from './ReviewDialog';

/** O visor está aberto, esperando o próximo trecho da fila chegar. */
const FIRST = 'first';

interface Group {
  eventId: string;
  title: string;
  items: ModerationItem[];
}

function groupByEvent(items: ModerationItem[]) {
  const groups = new Map<string, Group>();
  for (const item of items) {
    const group = groups.get(item.eventId) ?? { eventId: item.eventId, title: item.eventTitle, items: [] };
    group.items.push(item);
    groups.set(item.eventId, group);
  }
  return [...groups.values()];
}

interface TileProps {
  item: ModerationItem;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
}

function Tile({ item, selected, onSelect, onOpen }: TileProps) {
  const { submission } = item;
  const kind = submission.type === 'VIDEO' ? 'vídeo' : 'foto';
  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Revisar ${kind} de ${item.uploaderName}`}
        className={cn(
          'block w-full overflow-hidden rounded-xl border-[3px]',
          selected ? 'border-primary' : 'border-transparent',
        )}
      >
        <MediaThumb
          type={submission.type}
          url={submission.mediaUrl}
          thumbnailUrl={submission.thumbnailUrl}
          fit="natural"
        />
      </button>
      {/* A área de toque é maior que o círculo */}
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`${selected ? 'Desmarcar' : 'Selecionar'} ${kind} de ${item.uploaderName}`}
        onClick={onSelect}
        className="group absolute left-0 top-0 flex h-12 w-12 items-center justify-center"
      >
        <span
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-md',
            selected
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-white bg-black/40 text-transparent group-hover:text-white',
          )}
        >
          <Check className="h-4 w-4" />
        </span>
      </button>
      {(submission.caption || submission.anonymous) && (
        <span aria-hidden className="pointer-events-none absolute bottom-2 right-2 flex gap-1">
          {submission.anonymous && (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white">
              <EyeOff className="h-3.5 w-3.5" />
            </span>
          )}
          {submission.caption && (
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white">
              <MessageSquareText className="h-3.5 w-3.5" />
            </span>
          )}
        </span>
      )}
    </>
  );
}

/** A fila de moderação, separada por evento. */
export function PendingTab() {
  const [page, setPage] = useState(0);
  const list = usePendingItems(page);
  const review = useReview();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [rejecting, setRejecting] = useState<string[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [openIndex, setOpenIndex] = useState(0);

  // Revisar o último item de uma página a deixa vazia
  if (!list.scrolling && page > 0 && !list.isFetching && !list.error && list.items.length === 0) setPage(page - 1);

  const groups = groupByEvent(list.items);
  // A revisão segue a ordem da tela: um evento inteiro antes do próximo
  const ordered = groups.flatMap((group) => group.items);
  if (openId === FIRST && ordered.length > 0) setOpenId(ordered[0].submission.id);
  const found = ordered.findIndex((item) => item.submission.id === openId);
  // Se o item aberto saiu da lista, quem ocupou o lugar dele é o próximo
  const index = found >= 0 ? found : Math.min(openIndex, ordered.length - 1);

  // Só conta o que continua na tela: outra pessoa pode ter revisado nesse meio tempo
  const chosen = ordered.map((item) => item.submission.id).filter((id) => selected.has(id));

  const select = (ids: string[], value: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (value) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  const clear = () => setSelected(new Set());
  const changePage = (next: number) => {
    clear();
    window.scrollTo({ top: 0 });
    setPage(next);
  };
  const show = (next: number) => {
    setOpenIndex(next);
    setOpenId(ordered[next]?.submission.id ?? null);
  };

  const decide = (ids: string[], decision: 'APPROVE' | 'REJECT') => {
    if (openId && ids.includes(openId)) {
      const remains = (item: ModerationItem) => !ids.includes(item.submission.id);
      // O próximo; no fim da lista, o anterior. Só fecha quando não sobra nada
      const next = ordered.slice(index + 1).find(remains) ?? ordered.slice(0, index).reverse().find(remains);
      const fallback = list.total > ids.length ? FIRST : null;
      // Sem aviso flutuante: ele cairia em cima dos botões de quem está revisando em sequência
      review.mutate(
        { ids, decision, quiet: next !== undefined || fallback !== null },
        { onSuccess: () => setOpenId(next?.submission.id ?? fallback) },
      );
    } else {
      review.mutate({ ids, decision }, { onSuccess: () => select(ids, false) });
    }
  };

  return (
    <Paged
      list={list}
      page={page}
      onPageChange={changePage}
      empty="Nada para revisar"
      emptyDescription="Quando alguém enviar fotos ou vídeos para um evento, eles aparecem aqui."
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button onClick={() => show(0)}>
          <CheckCheck /> Revisar um por um
        </Button>
        {!list.scrolling && <Pager compact page={page} totalPages={list.totalPages} onChange={changePage} />}
      </div>

      {groups.map((group) => {
        const ids = group.items.map((item) => item.submission.id);
        const all = ids.every((id) => selected.has(id));
        return (
          <section key={group.eventId} aria-label={group.title} className="rounded-2xl border bg-card p-3 sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold leading-tight">{group.title}</h2>
                <p className="text-xs text-muted-foreground">{ids.length === 1 ? '1 envio' : `${ids.length} envios`}</p>
              </div>
              <Button variant="outline" size="sm" className="shrink-0" onClick={() => select(ids, !all)}>
                {all ? 'Desmarcar' : 'Selecionar todos'}
              </Button>
            </div>
            <Masonry items={group.items} getKey={(item) => item.submission.id}>
              {(item) => (
                <Tile
                  item={item}
                  selected={selected.has(item.submission.id)}
                  onSelect={() => select([item.submission.id], !selected.has(item.submission.id))}
                  onOpen={() => show(ordered.indexOf(item))}
                />
              )}
            </Masonry>
          </section>
        );
      })}

      {chosen.length > 0 && (
        <div className="sticky bottom-3 z-20 space-y-2 rounded-xl border bg-card p-2 shadow-lg sm:flex sm:items-center sm:gap-2 sm:space-y-0">
          <div className="flex min-w-0 flex-1 items-center justify-between">
            <p className="pl-2 text-sm font-semibold">
              {chosen.length === 1 ? '1 selecionado' : `${chosen.length} selecionados`}
            </p>
            <Button variant="ghost" size="sm" onClick={clear}>
              Limpar
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              disabled={review.isPending}
              onClick={() => setRejecting(chosen)}
            >
              <X /> Recusar
            </Button>
            <Button className="flex-1" disabled={review.isPending} onClick={() => decide(chosen, 'APPROVE')}>
              <Check /> Aprovar
            </Button>
          </div>
        </div>
      )}

      {openId !== null && ordered.length > 0 && (
        <ReviewDialog
          items={ordered}
          index={index}
          disabled={review.isPending || found < 0}
          onIndexChange={show}
          onClose={() => setOpenId(null)}
          onApprove={(item) => decide([item.submission.id], 'APPROVE')}
          onReject={(item) => setRejecting([item.submission.id])}
        />
      )}

      <ConfirmDeleteDialog
        open={rejecting !== null}
        onOpenChange={(open) => !open && setRejecting(null)}
        title={rejecting?.length === 1 ? 'Recusar este envio?' : `Recusar ${rejecting?.length ?? 0} envios?`}
        description="Os arquivos são apagados e não dá para desfazer. Quem enviou vê que não foi publicado."
        confirmText="Recusar"
        onConfirm={() => rejecting && decide(rejecting, 'REJECT')}
      />
    </Paged>
  );
}
