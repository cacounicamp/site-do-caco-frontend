import { useState } from 'react';
import { Play } from 'lucide-react';
import type { GalleryItem } from '../api/eventsApi';
import { GalleryViewer } from './GalleryViewer';

/** Mosaico de fotos e vídeos, cada foto na sua proporção. Clicar abre numa janela. */
export function EventGallery({ title, items }: { title: string; items: GalleryItem[] }) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3">
        {items.map((media, index) => (
          <li key={media.id} className="mb-3 break-inside-avoid">
            <button
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Abrir item ${index + 1} da galeria`}
              className="block w-full overflow-hidden rounded-xl border-2 border-transparent bg-muted hover:border-primary"
            >
              {media.type === 'IMAGE' ? (
                <img src={media.mediaUrl} alt="" loading="lazy" className="block w-full" />
              ) : (
                <span className="flex aspect-video items-center justify-center bg-neutral-900">
                  <span className="rounded-full bg-white/90 p-3 text-neutral-900">
                    <Play className="h-6 w-6 fill-current" />
                  </span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <GalleryViewer title={title} items={items} index={selected} onChange={setSelected} />
    </>
  );
}
