import { Gift, Pencil } from 'lucide-react';
import { AdminRow, AdminThumb } from '@/shared/components/AdminList';
import { IconButton } from '@/shared/ui/icon-button';
import type { Sticker } from '../../api/stickersApi';

const DAY = 24 * 60 * 60 * 1000;

interface AdminStickerRowProps {
  sticker: Sticker;
  now: number;
  onEdit: (sticker: Sticker) => void;
  onCodes: (sticker: Sticker) => void;
}

export function AdminStickerRow({ sticker, now, onEdit, onCodes }: AdminStickerRowProps) {
  const { originEvent } = sticker;

  return (
    <AdminRow
      image={<AdminThumb src={sticker.imageUrl} square />}
      title={sticker.name}
      onEdit={() => onEdit(sticker)}
      meta={originEvent ? originEvent.title : 'Sem evento'}
      tags={
        now - Date.parse(sticker.createdAt) < DAY && (
          <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">Nova</span>
        )
      }
      actions={
        <>
          <IconButton label="Códigos de resgate" onClick={() => onCodes(sticker)}>
            <Gift />
          </IconButton>
          <IconButton label="Editar" onClick={() => onEdit(sticker)}>
            <Pencil />
          </IconButton>
        </>
      }
    />
  );
}
