import { useState } from 'react';
import { Lock } from 'lucide-react';
import type { OwnedSticker, Sticker } from '../api/stickersApi';
import { StickerDialog } from './StickerDialog';

interface StickerGridProps {
  entries: { sticker: Sticker; owned?: OwnedSticker }[];
}

const TILE = 'flex h-full w-full flex-col items-center gap-1.5 rounded-xl border bg-card p-2 text-center';

/** `entries`: `{ sticker, owned }`; sem `owned`, a figurinha aparece bloqueada. */
export function StickerGrid({ entries }: StickerGridProps) {
  const [selected, setSelected] = useState<OwnedSticker | null>(null);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
        {entries.map(({ sticker, owned }) => (
          <li key={sticker.id}>
            {owned ? (
              <button type="button" onClick={() => setSelected(owned)} className={`${TILE} hover:border-primary`}>
                <img
                  src={sticker.imageUrl}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full rounded-lg object-cover"
                />
                <span className="line-clamp-2 text-sm font-semibold">{sticker.name}</span>
              </button>
            ) : (
              <div className={`${TILE} border-dashed border-input text-muted-foreground`}>
                <span className="flex aspect-square w-full items-center justify-center">
                  <Lock className="h-10 w-10" aria-label="Bloqueada" />
                </span>
                <span className="line-clamp-2 text-sm">
                  {sticker.originEvent ? `Vá a: ${sticker.originEvent.title}` : 'Bloqueada'}
                </span>
              </div>
            )}
          </li>
        ))}
      </ul>

      <StickerDialog owned={selected} onClose={() => setSelected(null)} />
    </>
  );
}
