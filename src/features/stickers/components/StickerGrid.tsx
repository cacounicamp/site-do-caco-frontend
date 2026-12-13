import { useState } from 'react';
import { Lock } from 'lucide-react';
import type { OwnedSticker, Sticker } from '../api/stickersApi';
import { StickerDialog } from './StickerDialog';

interface StickerGridProps {
  entries: { sticker: Sticker; owned?: OwnedSticker }[];
}

/** `entries`: `{ sticker, owned }`; sem `owned`, a figurinha aparece bloqueada. */
export function StickerGrid({ entries }: StickerGridProps) {
  const [selected, setSelected] = useState<OwnedSticker | null>(null);

  return (
    <>
      <ul className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
        {entries.map(({ sticker, owned }) => (
          <li
            key={sticker.id}
            className="relative aspect-square rounded-lg border-2 border-primary/30 overflow-hidden transition-shadow hover:shadow-lg"
          >
            {owned ? (
              <button
                type="button"
                onClick={() => setSelected(owned)}
                className="group w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <img
                  src={sticker.imageUrl}
                  alt={sticker.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 text-left text-white text-sm font-medium opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                  {sticker.name}
                </span>
              </button>
            ) : (
              <div className="w-full h-full bg-muted flex flex-col items-center justify-center">
                <Lock className="h-8 w-8 mb-2 text-muted-foreground/50" />
                <p className="text-xs text-muted-foreground">Bloqueada</p>
              </div>
            )}
          </li>
        ))}
      </ul>

      <StickerDialog owned={selected} onClose={() => setSelected(null)} />
    </>
  );
}
