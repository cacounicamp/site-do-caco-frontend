import { useState, type KeyboardEvent, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { MarkdownContent } from '@/shared/components/editor/MarkdownContent';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog';
import { IconButton } from '@/shared/ui/icon-button';
import { cn } from '@/shared/lib/utils';
import type { GalleryItem } from '../api/eventsApi';
import { GalleryMedia } from './GalleryMedia';

// Distância mínima (em px) para o arrasto do dedo trocar de item
const MIN_SWIPE = 50;
const CONTROL = 'bg-white/10 text-white hover:bg-white/25 hover:text-white';

interface GalleryViewerProps {
  items: GalleryItem[];
  /** Item aberto, ou `null` com o visor fechado. */
  index: number | null;
  onChange: (index: number | null) => void;
}

/** A foto ou o vídeo em tela cheia, sobre fundo preto, com as miniaturas embaixo. */
export function GalleryViewer({ items, index, onChange }: GalleryViewerProps) {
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
        className="dark left-0 top-0 flex h-[100dvh] max-w-none translate-x-0 translate-y-0 flex-col gap-3 rounded-none border-0 bg-black p-3 text-white"
      >
        <DialogTitle className="sr-only">Galeria</DialogTitle>
        <DialogDescription className="sr-only">Item ampliado da galeria do evento</DialogDescription>

        {item && index !== null && (
          <>
            <div className="flex items-center justify-between gap-3">
              <span className="px-2 font-mono text-sm">
                {index + 1} / {items.length}
              </span>
              <DialogClose asChild>
                <IconButton label="Fechar" className={CONTROL}>
                  <X />
                </IconButton>
              </DialogClose>
            </div>

            <div
              className="relative flex min-h-0 flex-1 items-center justify-center"
              onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
              onTouchEnd={onTouchEnd}
            >
              <GalleryMedia
                key={item.id}
                type={item.type}
                url={item.mediaUrl}
                alt={`Galeria ${index + 1}`}
                className={
                  item.type === 'IMAGE' ? 'h-full !object-contain !bg-transparent' : 'aspect-video max-h-full max-w-5xl'
                }
              />
              {several && (
                <>
                  <IconButton label="Anterior" className={cn(CONTROL, 'absolute left-0')} onClick={() => step(-1)}>
                    <ChevronLeft />
                  </IconButton>
                  <IconButton label="Próximo" className={cn(CONTROL, 'absolute right-0')} onClick={() => step(1)}>
                    <ChevronRight />
                  </IconButton>
                </>
              )}
            </div>

            {item.caption && (
              <div className="mx-auto max-h-24 max-w-2xl overflow-y-auto text-center [&_p:last-child]:mb-0">
                <MarkdownContent content={item.caption} />
              </div>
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
                      'flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white/10',
                      position !== index && 'opacity-40 hover:opacity-100',
                    )}
                  >
                    {media.type === 'IMAGE' ? (
                      <img src={media.mediaUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <Play className="h-5 w-5" />
                    )}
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
