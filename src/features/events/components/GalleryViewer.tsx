import { useState, type KeyboardEvent, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Flag, X } from 'lucide-react';
import { MarkdownContent } from '@/shared/components/editor/MarkdownContent';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog';
import { IconButton } from '@/shared/ui/icon-button';
import { cn } from '@/shared/lib/utils';
import type { GalleryItem } from '../api/eventsApi';
import { GalleryMedia } from './GalleryMedia';
import { MediaThumb } from './MediaThumb';
import { isVideoFile } from '../utils/media';

// Distância mínima (em px) para o arrasto do dedo trocar de item
const MIN_SWIPE = 50;
const ARROW = 'absolute top-1/2 -translate-y-1/2 bg-black/50 text-white hover:bg-black/75 hover:text-white';

interface GalleryViewerProps {
  /** Nome do evento, para a pessoa saber de onde é a galeria. */
  title: string;
  items: GalleryItem[];
  /** Item aberto, ou `null` com o visor fechado. */
  index: number | null;
  onChange: (index: number | null) => void;
  onReport: (item: GalleryItem) => void;
}

/** A foto ou o vídeo em uma janela sobre a página do evento, com as miniaturas embaixo. */
export function GalleryViewer({ title, items, index, onChange, onReport }: GalleryViewerProps) {
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const item = index === null ? undefined : items[index];
  const several = items.length > 1;

  const step = (delta: number) => {
    if (index !== null) onChange((index + delta + items.length) % items.length);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    // No vídeo, as setas avançam e voltam a reprodução
    if ((event.target as HTMLElement).tagName === 'VIDEO') return;
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  };

  const onTouchEnd = (event: TouchEvent) => {
    if (touchStart === null) return;
    const distance = touchStart - event.changedTouches[0].clientX;
    if (several && Math.abs(distance) > MIN_SWIPE) step(distance > 0 ? 1 : -1);
    setTouchStart(null);
  };

  return (
    <Dialog open={item !== undefined} onOpenChange={(open) => !open && onChange(null)}>
      <DialogContent
        hideClose
        onKeyDown={onKeyDown}
        className="flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl flex-col gap-3 overflow-y-auto bg-card p-3 sm:p-4"
      >
        <DialogDescription className="sr-only">Item ampliado da galeria do evento</DialogDescription>

        {item && index !== null && (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <DialogTitle className="truncate font-display leading-tight">{title}</DialogTitle>
                <p className="text-sm text-muted-foreground">
                  Galeria · <span data-position>{`${index + 1} de ${items.length}`}</span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <IconButton label="Denunciar" onClick={() => onReport(item)}>
                  <Flag />
                </IconButton>
                <DialogClose asChild>
                  <IconButton label="Fechar">
                    <X />
                  </IconButton>
                </DialogClose>
              </div>
            </div>

            <div
              // Altura fixa, para a janela não pular de um item para outro
              className="relative flex h-[45dvh] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted sm:h-[58dvh]"
              onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
              onTouchEnd={onTouchEnd}
            >
              <GalleryMedia
                key={item.id}
                type={item.type}
                url={item.mediaUrl}
                alt={`Galeria ${index + 1}`}
                className={
                  item.type === 'IMAGE'
                    ? 'h-full !object-contain !bg-transparent'
                    : isVideoFile(item.mediaUrl)
                      ? 'h-full !bg-transparent'
                      : 'aspect-video max-h-full'
                }
              />
              {several && (
                <>
                  <IconButton label="Anterior" className={cn(ARROW, 'left-2')} onClick={() => step(-1)}>
                    <ChevronLeft />
                  </IconButton>
                  <IconButton label="Próximo" className={cn(ARROW, 'right-2')} onClick={() => step(1)}>
                    <ChevronRight />
                  </IconButton>
                </>
              )}
            </div>

            {item.caption && (
              <div className="max-h-[28dvh] min-h-12 shrink-0 overflow-y-auto rounded-lg bg-muted px-4 py-3 text-base [&_p:last-child]:mb-0">
                <MarkdownContent content={item.caption} />
              </div>
            )}

            {item.authorName && (
              <p className="text-center text-xs text-muted-foreground">Enviado por {item.authorName}</p>
            )}

            {several && (
              <div className="flex shrink-0 gap-2 overflow-x-auto p-1 [justify-content:safe_center]">
                {items.map((media, position) => (
                  <button
                    key={media.id}
                    type="button"
                    onClick={() => onChange(position)}
                    aria-label={`Ver o item ${position + 1}`}
                    aria-current={position === index}
                    className={cn(
                      'flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border-2 border-transparent bg-muted',
                      position === index ? 'border-primary' : 'opacity-50 hover:opacity-100',
                    )}
                  >
                    <MediaThumb
                      type={media.type}
                      url={media.mediaUrl}
                      thumbnailUrl={media.thumbnailUrl}
                      fit="contain"
                      className="h-full w-full"
                    />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
