import { useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/shared/ui/dialog';
import { MarkdownContent } from '@/shared/components/editor/MarkdownContent';
import type { GalleryItem } from '../api/eventsApi';
import { GalleryMedia } from './GalleryMedia';

/** Grade de fotos e vídeos com visualização ampliada. */
export function EventGallery({ items }: { items: GalleryItem[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const item = selected === null ? null : items[selected];

  const step = (delta: number) =>
    setSelected((index) => (index === null ? null : (index + delta + items.length) % items.length));

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((media, index) => (
          <button
            key={media.id}
            type="button"
            onClick={() => setSelected(index)}
            aria-label={`Abrir item ${index + 1} da galeria`}
            className="relative aspect-square overflow-hidden rounded-lg bg-muted hover:opacity-90 transition-opacity group"
          >
            {media.type === 'IMAGE' ? (
              <img
                src={media.mediaUrl}
                alt=""
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <Play className="mx-auto h-10 w-10 text-muted-foreground" />
            )}
          </button>
        ))}
      </div>

      <Dialog open={item !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-[95vw] md:max-w-4xl max-h-[95vh] overflow-y-auto p-4 pt-12">
          <DialogTitle className="sr-only">Galeria</DialogTitle>
          <DialogDescription className="sr-only">Item ampliado da galeria do evento</DialogDescription>
          {item && selected !== null && (
            <div className="space-y-3">
              <GalleryMedia
                key={item.id}
                type={item.type}
                url={item.mediaUrl}
                alt={`Galeria ${selected + 1}`}
                className={item.type === 'IMAGE' ? 'max-h-[70vh] !object-contain' : 'aspect-video'}
              />
              <div className="flex items-center justify-center gap-4 text-sm">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => step(-1)}
                  disabled={items.length < 2}
                  aria-label="Anterior"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                {selected + 1} / {items.length}
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => step(1)}
                  disabled={items.length < 2}
                  aria-label="Próximo"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
              {item.caption && (
                <div className="text-sm [&_.prose]:max-w-none [&_p:last-child]:mb-0">
                  <MarkdownContent content={item.caption} />
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
