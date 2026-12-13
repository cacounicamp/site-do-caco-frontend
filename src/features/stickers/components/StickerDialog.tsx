import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import type { OwnedSticker } from '../api/stickersApi';
import { OriginEventInfo } from './OriginEventInfo';

interface StickerDialogProps {
  owned: OwnedSticker | null;
  onClose: () => void;
}

/** `owned` é um item de `user/stickers`; `null` mantém o diálogo fechado. */
export function StickerDialog({ owned, onClose }: StickerDialogProps) {
  if (!owned) return null;
  const { sticker, obtainedAt } = owned;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[92vw] max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader className="space-y-1">
          <DialogTitle className="text-xl sm:text-2xl">{sticker.name}</DialogTitle>
          <DialogDescription>Obtida em {new Date(obtainedAt).toLocaleDateString('pt-BR')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <img
            src={sticker.imageUrl}
            alt={sticker.name}
            className="aspect-square w-full rounded-xl object-cover bg-muted ring-1 ring-border"
          />
          {sticker.description && (
            <p className="rounded-lg border bg-muted/40 p-4 leading-relaxed">{sticker.description}</p>
          )}
          <OriginEventInfo event={sticker.originEvent} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
