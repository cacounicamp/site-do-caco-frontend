import { Gift, Pencil } from 'lucide-react';
import { IconButton } from '@/shared/ui/icon-button';
import type { Sticker } from '../../api/stickersApi';

const DAY = 24 * 60 * 60 * 1000;

interface AdminStickerCardProps {
  sticker: Sticker;
  now: number;
  onEdit: (sticker: Sticker) => void;
  onCodes: (sticker: Sticker) => void;
}

/** A figurinha pela imagem, com o nome, o evento e as ações embaixo. */
export function AdminStickerCard({ sticker, now, onEdit, onCodes }: AdminStickerCardProps) {
  const { originEvent } = sticker;
  const isNew = now - Date.parse(sticker.createdAt) < DAY;

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border bg-card">
      <div className="relative">
        <img src={sticker.imageUrl} alt="" loading="lazy" className="aspect-square w-full bg-muted object-cover" />
        {isNew && (
          <span className="absolute left-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
            Nova
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 pb-1">
        <button
          type="button"
          onClick={() => onEdit(sticker)}
          className="line-clamp-2 text-left font-display font-semibold leading-snug hover:underline"
        >
          {sticker.name}
        </button>
        <p className="line-clamp-2 text-sm text-muted-foreground">{originEvent ? originEvent.title : 'Sem evento'}</p>
      </div>
      <div className="flex justify-end gap-1 px-1 pb-1">
        <IconButton label="Códigos de resgate" onClick={() => onCodes(sticker)}>
          <Gift />
        </IconButton>
        <IconButton label="Editar" onClick={() => onEdit(sticker)}>
          <Pencil />
        </IconButton>
      </div>
    </li>
  );
}
